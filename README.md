# AI-Powered NCD Prevention Assistant (Nigeria)

A Retrieval-Augmented Generation (RAG) prototype engineered to tackle Nigeria's Non-Communicable Disease (NCD) crisis by converting clinical public health data into culturally grounded, actionable dietary literacy.

---

## Problem Overview
Non-Communicable Diseases (cardiovascular diseases, type 2 diabetes, stroke) account for approximately 27% of annual deaths in Nigeria. Over 70% of treatment costs are paid out-of-pocket, pushing low-income households into catastrophic medical debt. Due to an information vacuum around preventive health, preventable conditions often go undetected until they become severe and expensive to manage.

## Technical Architecture
This Proof of Concept (PoC) implements a **Retrieval-Augmented Generation (RAG)** pipeline to deliver accurate, localized preventive lifestyle counseling:

1. **Authoritative Knowledge Base**: Curated reference documents adapting FMOH and WHO AFRO dietary guidelines, containing sodium thresholds, free sugar limits, and healthy fat guidelines.
2. **Document Processing & Chunking**: Utilizes `RecursiveCharacterTextSplitter` with semantic boundaries to preserve clinical meaning.
3. **Dense Vector Embeddings**: Encodes document chunks via `sentence-transformers/all-MiniLM-L6-v2` and indexes them in a `FAISS` vector store.
4. **Culturally Grounded Prompt Engineering**: Restricts responses strictly to retrieved facts while prioritizing local Nigerian dietary substitutes (e.g., iru/dawadawa, unsweetened zobo, local whole grains) over generic Western advice.
5. **Clinical Safety Guardrails**: Includes instructions to identify acute emergency symptoms and direct users immediately to Primary Healthcare Centres (PHCs).

---

## Directory Structure
```text
ncd-prevention-rag/
├── data/
│   └── nigeria_dietary_guidelines.txt   # Curated localized public health reference
├── src/
│   ├── __init__.py
│   └── pipeline.py                     # Document indexing, FAISS vector store & RAG chain
├── .gitignore
├── README.md                           # Project documentation & PoC overview
└── requirements.txt                    # Project dependencies