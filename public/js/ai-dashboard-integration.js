
// ============================================
// AI Assistant Integration
// ============================================

function initializeAIAssistant() {
    healthAssistant = new HealthAssistant();

    const aiFab = document.getElementById('aiFab');
    const aiPanel = document.getElementById('aiPanel');
    const aiHeader = document.getElementById('aiHeader');
    const togglePanel = document.getElementById('togglePanel');
    const clearChat = document.getElementById('clearChat');
    const aiInput = document.getElementById('aiInput');
    const aiSendBtn = document.getElementById('aiSendBtn');
    const aiChatContainer = document.getElementById('aiChatContainer');

    // Toggle panel with FAB
    aiFab.addEventListener('click', () => {
        aiPanel.classList.toggle('minimized');
        aiFab.classList.toggle('hidden');
    });

    // Toggle panel with header
    aiHeader.addEventListener('click', () => {
        aiPanel.classList.toggle('minimized');
    });

    // Minimize button
    togglePanel.addEventListener('click', (e) => {
        e.stopPropagation();
        aiPanel.classList.add('minimized');
        aiFab.classList.remove('hidden');
    });

    // Clear chat
    clearChat.addEventListener('click', (e) => {
        e.stopPropagation();
        healthAssistant.clearHistory();
        aiChatContainer.innerHTML = `
            <div class="ai-message ai">
                <div class="ai-message-avatar">🤖</div>
                <div class="ai-message-content">
                    Chat cleared! How can I help you today?
                </div>
            </div>
        `;
    });

    // Send message
    async function sendMessage() {
        const message = aiInput.value.trim();
        if (!message) return;

        // Add user message to UI
        addMessageToUI(message, 'user');
        aiInput.value = '';
        aiSendBtn.disabled = true;

        // Show typing indicator
        const typingId = showTypingIndicator();

        // Get AI response
        const response = await healthAssistant.sendMessage(message);

        // Remove typing indicator
        document.getElementById(typingId)?.remove();

        // Add AI response to UI
        addMessageToUI(response, 'ai');
        aiSendBtn.disabled = false;
        aiInput.focus();
    }

    // Event listeners for sending
    aiSendBtn.addEventListener('click', sendMessage);
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    console.log('AI Assistant initialized');
}

function addMessageToUI(content, sender) {
    const aiChatContainer = document.getElementById('aiChatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}`;

    const avatar = sender === 'user' ? '👤' : '🤖';

    messageDiv.innerHTML = `
        <div class="ai-message-avatar">${avatar}</div>
        <div class="ai-message-content">${content}</div>
    `;

    aiChatContainer.appendChild(messageDiv);
    aiChatContainer.scrollTop = aiChatContainer.scrollHeight;
}

function showTypingIndicator() {
    const aiChatContainer = document.getElementById('aiChatContainer');
    const typingId = 'typing-' + Date.now();

    const typingDiv = document.createElement('div');
    typingDiv.id = typingId;
    typingDiv.className = 'ai-message ai';
    typingDiv.innerHTML = `
        <div class="ai-message-avatar">🤖</div>
        <div class="ai-loading">
            <div class="ai-loading-dot"></div>
            <div class="ai-loading-dot"></div>
            <div class="ai-loading-dot"></div>
        </div>
    `;

    aiChatContainer.appendChild(typingDiv);
    aiChatContainer.scrollTop = aiChatContainer.scrollHeight;

    return typingId;
}
