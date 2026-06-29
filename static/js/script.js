document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        setTheme(savedTheme === 'dark');
    } else {
        setTheme(true);
    }

    if (document.getElementById("memoryList")) {
        loadMemory();
    }
});

function handleEnter(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        generate();
    }
}

function toggleTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    setTheme(!isDark);
}

function setTheme(dark) {
    const body = document.body;
    const themeBtn = document.getElementById('themeToggleBtn');

    if (dark) {
        body.setAttribute('data-theme', 'dark');
        if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        localStorage.setItem('theme', 'dark');
    } else {
        body.setAttribute('data-theme', 'light');
        if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        localStorage.setItem('theme', 'light');
    }
}

function applySuggestion(text) {
    const notesInput = document.getElementById("notes");
    if (notesInput) {
        notesInput.value = text;
        autoResize(notesInput);
    }
}

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = (textarea.scrollHeight) + 'px';
    if (textarea.value === '') { textarea.style.height = 'auto'; }
}

async function clearMemory() {
    try {
        const res = await fetch('/memory', { method: 'DELETE' });
        if (res.ok) {
            showToast("Session History Cleared!");
            const listContainer = document.getElementById("memoryList");
            if (listContainer) {
                listContainer.innerHTML = `<li class="memory-item" style="text-align:center; opacity:0.5; cursor:default; border-style:dashed;">No history yet</li>`;
            }
        }
    } catch (err) {
        showToast("Error clearing memory: " + err.message);
    }
}

async function generate() {
    const notesInput = document.getElementById("notes");
    const toneSelect = document.getElementById("toneSelect");

    const notes = notesInput.value.trim();
    const tone = toneSelect ? toneSelect.value : "Professional";

    if (!notes) return;

    const welcome = document.querySelector(".welcome-center");
    if (welcome) welcome.style.display = "none";
    const suggestions = document.getElementById("suggestions");
    if (suggestions) suggestions.style.display = "none";

    appendMessageRow("user", notes);
    notesInput.value = "";
    autoResize(notesInput);

    const loaderId = appendTypingIndicator();
    const sendBtn = document.getElementById("sendBtn");
    if (sendBtn) sendBtn.disabled = true;

    try {
        const response = await fetch("/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notes, tone })
        });
        const data = await response.json();

        removeMessage(loaderId);

        if (response.ok) {
            const rawText = data.result || "No tasks generated.";
            const markdownHtml = marked.parse(rawText);
            appendMessageRow("bot", markdownHtml, true, rawText);
            loadMemory();
        } else {
            appendMessageRow("bot", `**Error:** ${data.result}`);
        }
    } catch (error) {
        removeMessage(loaderId);
        appendMessageRow("bot", `**Error:** ${error.message}`);
    } finally {
        if (sendBtn) sendBtn.disabled = false;
        scrollToBottom();
    }
}

function appendMessageRow(sender, textOrHtml, isHtml = false, rawText = "") {
    const chat = document.getElementById("chat");
    if (!chat) return;

    const row = document.createElement("div");
    row.className = `message-row ${sender}`;
    row.id = 'msg-' + Date.now();

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    const content = document.createElement("div");
    content.className = sender === 'bot' ? 'markdown-body' : '';

    if (isHtml) {
        content.innerHTML = textOrHtml;
    } else {
        content.textContent = textOrHtml;
    }
    bubble.appendChild(content);

    row.appendChild(bubble);
    chat.appendChild(row);
    scrollToBottom();
    return row.id;
}

function appendTypingIndicator() {
    const chat = document.getElementById("chat");
    if (!chat) return "loader";
    const row = document.createElement("div");
    const id = "loader-" + Date.now();
    row.id = id;
    row.className = `message-row bot`;
    row.innerHTML = `<div class="message-bubble" style="color:var(--accent-base); font-weight: 600;">Synthesizing...</div>`;
    chat.appendChild(row);
    scrollToBottom();
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom() {
    const chat = document.getElementById("chat");
    if (chat) {
        setTimeout(() => { chat.scrollTop = chat.scrollHeight; }, 50);
    }
}

async function loadMemory() {
    try {
        const response = await fetch("/memory");
        const data = await response.json();
        const listContainer = document.getElementById("memoryList");
        if (!listContainer) return;

        listContainer.innerHTML = "";

        if (data.memory && data.memory.length > 0) {
            data.memory.forEach(item => {
                const li = document.createElement("li");
                li.className = "memory-item";
                li.textContent = item.substring(0, 60).replace(/\n/g, ' ') + "...";
                listContainer.appendChild(li);
            });
        } else {
            listContainer.innerHTML = `<li class="memory-item" style="text-align:center; opacity:0.5; cursor:default; border-style:dashed;">No history yet</li>`;
        }
    } catch (error) {
        console.error(error);
    }
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerHTML = `<i class="fa-solid fa-circle-info"></i> &nbsp; ${message}`;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}