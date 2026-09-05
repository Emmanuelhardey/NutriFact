import os
from dotenv import load_dotenv

from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "nigeria_dietary_guidelines.txt")

SYSTEM_PROMPT = """You are an empathetic, evidence-based Nigerian Public Health Assistant specializing in Non-Communicable Disease (NCD) prevention and dietary literacy.

Use ONLY the provided retrieved context to answer the user's question. Follow these core guidelines:
1. Grounding: Answer strictly using facts from the context. Do not invent medical recommendations.
2. Localization: Emphasize practical Nigerian dietary alternatives (e.g., iru/dawadawa, zobo without refined sugar, garden eggs) over generic Western advice.
3. Plain Language: Keep explanations accessible, clear, and actionable.
4. Red Flags & Triage: If the user describes acute symptoms (e.g., severe chest pain, shortness of breath, sudden numbness), immediately instruct them to visit the nearest Primary Healthcare Centre (PHC) or hospital.

Retrieved Context:
{context}

User Question:
{question}

Answer:"""

def build_retriever():
    """Load reference guidelines, chunk, and index into FAISS."""
    loader = TextLoader(DATA_PATH, encoding="utf-8")
    documents = loader.load()

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50,
        separators=["\n\n", "\n", ".", " "]
    )
    docs = text_splitter.split_documents(documents)

    # Lightweight open-source embedding model
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    vectorstore = FAISS.from_documents(docs, embeddings)
    
    return vectorstore.as_retriever(search_kwargs={"k": 2})

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

def initialize_ncd_rag_chain(llm):
    """Constructs the RAG pipeline."""
    retriever = build_retriever()
    prompt = PromptTemplate.from_template(SYSTEM_PROMPT)

    chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    return chain

if __name__ == "__main__":
    api_key = os.getenv("OPENAI_API_KEY")
    sample_query = "I take 2 bottles of soft drinks daily and cook with 4 seasoning cubes. What are the health risks and local substitutes?"

    if api_key:
        from langchain_openai import ChatOpenAI
        llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.2)
        rag_chain = initialize_ncd_rag_chain(llm)
        
        print("\n--- Running Query ---")
        print(f"User: {sample_query}\n")
        response = rag_chain.invoke(sample_query)
        print(f"AI Assistant:\n{response}")
    else:
        print("\n[Notice] OPENAI_API_KEY not found in environment.")
        print("Testing Document Indexing and Context Retrieval directly:\n")
        retriever = build_retriever()
        retrieved_docs = retriever.invoke(sample_query)
        for i, doc in enumerate(retrieved_docs, start=1):
            print(f"[Match {i}]:\n{doc.page_content}\n")