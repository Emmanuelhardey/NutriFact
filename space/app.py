# NutriFact on a Hugging Face Gradio Space (ZeroGPU)

# ---------- Stage 1: Tools we need ----------
import json

import spaces                      # ZeroGPU: lends us a GPU when a question arrives
import gradio as gr
import torch
from sentence_transformers import SentenceTransformer
from transformers import AutoModelForCausalLM, AutoTokenizer

# ---------- Stage 2: Load your data ----------
with open("nutrifact_knowledge_v3.json", encoding="utf-8") as f:
    records = json.load(f)

# ---------- Stage 3: Search (same as your notebook) ----------
searcher = SentenceTransformer("intfloat/multilingual-e5-small", device="cuda")
texts = ["passage: " + r["description"] + ". " + r["main_section"] for r in records]
# Do not call searcher.encode() out here: on ZeroGPU, run models only inside @spaces.GPU


def search(question, top_k=5):
    record_vectors = searcher.encode(texts, normalize_embeddings=True)   # fast: only ~100 records
    question_vector = searcher.encode("query: " + question, normalize_embeddings=True)
    scores = record_vectors @ question_vector
    best = scores.argsort()[::-1][:top_k]
    return [records[i] for i in best]


# ---------- Stage 4: Load N-ATLaS ----------
# The HF_TOKEN secret in your Space settings is picked up automatically.
model_name = "NCAIR1/N-ATLaS"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name, torch_dtype=torch.bfloat16)
model.to("cuda")                   # ZeroGPU needs this here, outside any function

RULES = """You are NutriFact, a nutrition assistant for Nigeria.
Answer ONLY from the facts below, in the same language as the user's question.
Keep numbers, units and drink variants (for example 'less sugar') exactly as written.
If the facts do not contain the answer, say you do not know.
The 50 g daily limit is for a 2,000 calorie diet, not a limit for children."""


# ---------- Stage 5: Answer a question ----------
@spaces.GPU(duration=45)           # hold the GPU for at most 45 seconds
def ask(question):
    question = question.strip()[:500]      # ignore very long input
    if not question:
        return "Please type a question."

    facts = "\n".join(
        f"- {r['description']}: {r['main_section']} (as of {r['as_of']})"
        for r in search(question)
    )
    messages = [
        {"role": "system", "content": RULES + "\n\nFACTS:\n" + facts},
        {"role": "user", "content": question},
    ]
    inputs = tokenizer.apply_chat_template(
        messages, add_generation_prompt=True, return_tensors="pt", return_dict=True
    ).to("cuda")

    end_of_answer = tokenizer.convert_tokens_to_ids("<|eot_id|>")
    output = model.generate(
        **inputs,
        max_new_tokens=250,
        do_sample=False,
        repetition_penalty=1.05,
        eos_token_id=end_of_answer,
        pad_token_id=end_of_answer,
    )
    new_part = output[0][inputs["input_ids"].shape[1]:]
    return tokenizer.decode(new_part, skip_special_tokens=True)


# ---------- Stage 6: The web page and API ----------
demo = gr.Interface(
    fn=ask,
    inputs=gr.Textbox(label="Ask NutriFact", lines=2),
    outputs=gr.Textbox(label="Answer"),
    title="NutriFact",
    description="N-ATLaS is an initiative of the Federal Ministry of Communications, "
                "Innovation and Digital Economy, and powered by Awarri Technologies.",
    api_name="ask",                # your website will call this name
)

demo.launch()
