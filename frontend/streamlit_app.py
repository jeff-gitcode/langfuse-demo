import httpx
import streamlit as st
import os

API_URL = os.getenv("POC_API_URL", "http://localhost:8000")

st.set_page_config(page_title="Langfuse POC", layout="wide")
st.title("Langfuse POC")

if "session_id" not in st.session_state:
    st.session_state.session_id = "streamlit-session"
if "messages" not in st.session_state:
    st.session_state.messages = []

with st.sidebar:
    st.subheader("Session")
    st.session_state.session_id = st.text_input(
        "Session ID",
        value=st.session_state.session_id,
    )
    if st.button("Ingest policy documents"):
        response = httpx.post(f"{API_URL}/documents/ingest", timeout=60)
        response.raise_for_status()
        st.success(response.json())

for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

question = st.chat_input("Ask a synthetic company-policy question")
if question:
    st.session_state.messages.append({"role": "user", "content": question})
    with st.chat_message("user"):
        st.markdown(question)

    try:
        response = httpx.post(
            f"{API_URL}/chat",
            json={
                "question": question,
                "session_id": st.session_state.session_id,
                "top_k": 5,
            },
            timeout=120,
        )
        response.raise_for_status()
        body = response.json()
    except httpx.HTTPError:
        st.error("FastAPI request failed. Review the API health and container logs.")
        st.stop()
    answer = body["answer"]
    sources = body["sources"]
    if sources:
        answer += "\n\n**Sources:** " + ", ".join(
            f"`{item['source']}#{item['document_id']}`" for item in sources
        )

    st.session_state.messages.append({"role": "assistant", "content": answer})
    with st.chat_message("assistant"):
        st.markdown(answer)
        if body.get("trace_id"):
            langfuse_url = os.getenv(
                "LANGFUSE_BASE_URL",
                "http://localhost:3000",
            ).replace("langfuse-langfuse-web-1", "localhost")
            st.link_button(
                "Open Langfuse Trace",
                f"{langfuse_url}/project/crewai-demo/traces/{body['trace_id']}",
            )
            try:
                httpx.get(
                    f"{langfuse_url}/api/public/v2/observations",
                    params={"traceId": body["trace_id"], "limit": 100},
                    auth=(
                        os.getenv("LANGFUSE_PUBLIC_KEY", ""),
                        os.getenv("LANGFUSE_SECRET_KEY", ""),
                    ),
                    timeout=30,
                ).raise_for_status()
            except httpx.HTTPError:
                pass
            left, right = st.columns(2)
            if left.button("Thumbs up", key=f"up-{len(st.session_state.messages)}"):
                feedback = httpx.post(
                    f"{API_URL}/feedback",
                    json={"trace_id": body["trace_id"], "score": 1.0},
                    timeout=30,
                )
                feedback.raise_for_status()
                st.success("Feedback recorded")
            if right.button("Thumbs down", key=f"down-{len(st.session_state.messages)}"):
                feedback = httpx.post(
                    f"{API_URL}/feedback",
                    json={"trace_id": body["trace_id"], "score": 0.0},
                    timeout=30,
                )
                feedback.raise_for_status()
                st.success("Feedback recorded")
