const vocabularyData = [
    { word: 'apple', meaning: '蘋果', category: 'basic', learned: false },
    { word: 'book', meaning: '書', category: 'basic', learned: false },
    { word: 'travel', meaning: '旅行', category: 'intermediate', learned: false },
    { word: 'discover', meaning: '發現', category: 'intermediate', learned: false },
    { word: 'challenge', meaning: '挑戰', category: 'advanced', learned: false },
    { word: 'imagine', meaning: '想像', category: 'advanced', learned: false }
];

const state = {
    filteredWords: [...vocabularyData],
    currentIndex: 0,
    learnedCount: 0,
    todayCount: 0,
};

const elements = {
    categorySelect: document.getElementById('categorySelect'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    resetBtn: document.getElementById('resetBtn'),
    currentCard: document.getElementById('currentCard'),
    cardWord: document.getElementById('cardWord'),
    cardMeaning: document.getElementById('cardMeaning'),
    cardCounter: document.getElementById('cardCounter'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    markKnownBtn: document.getElementById('markKnownBtn'),
    learnedCount: document.getElementById('learnedCount'),
    totalCount: document.getElementById('totalCount'),
    progressFill: document.getElementById('progressFill'),
    searchInput: document.getElementById('searchInput'),
    listCategorySelect: document.getElementById('listCategorySelect'),
    wordList: document.getElementById('wordList'),
    totalWords: document.getElementById('totalWords'),
    statsLearned: document.getElementById('statsLearned'),
    statsProgress: document.getElementById('statsProgress'),
    statsTodayCount: document.getElementById('statsTodayCount'),
    categoryStats: document.getElementById('categoryStats'),
    addWordForm: document.getElementById('addWordForm'),
    newWord: document.getElementById('newWord'),
    newMeaning: document.getElementById('newMeaning'),
    newCategory: document.getElementById('newCategory')
};

function init() {
    loadWordsFromStorage();
    applyFilters();
    renderCard();
    renderWordList();
    renderStats();
    bindEvents();
}

function bindEvents() {
    elements.categorySelect.addEventListener('change', () => {
        state.currentIndex = 0;
        applyFilters();
        renderCard();
    });

    elements.shuffleBtn.addEventListener('click', () => {
        shuffleWords();
        renderCard();
    });

    elements.resetBtn.addEventListener('click', () => {
        resetLearningProgress();
    });

    elements.prevBtn.addEventListener('click', () => {
        showPreviousCard();
    });

    elements.nextBtn.addEventListener('click', () => {
        showNextCard();
    });

    elements.currentCard.addEventListener('click', () => {
        elements.currentCard.classList.toggle('flipped');
    });

    elements.markKnownBtn.addEventListener('click', () => {
        markCurrentWordAsLearned();
    });

    elements.searchInput.addEventListener('input', () => {
        renderWordList();
    });

    elements.listCategorySelect.addEventListener('change', () => {
        renderWordList();
    });

    elements.addWordForm.addEventListener('submit', event => {
        event.preventDefault();
        addNewWord();
    });
}

function loadWordsFromStorage() {
    const stored = localStorage.getItem('vocabAppData');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                vocabularyData.length = 0;
                vocabularyData.push(...parsed);
            }
        } catch (error) {
            console.warn('載入本機資料失敗', error);
        }
    }
}

function saveWordsToStorage() {
    localStorage.setItem('vocabAppData', JSON.stringify(vocabularyData));
}

function applyFilters() {
    const category = elements.categorySelect.value;

    state.filteredWords = vocabularyData.filter(word => {
        return category === 'all' || word.category === category;
    });

    if (state.filteredWords.length === 0) {
        state.currentIndex = 0;
    } else if (state.currentIndex >= state.filteredWords.length) {
        state.currentIndex = state.filteredWords.length - 1;
    }
}

function renderCard() {
    const total = state.filteredWords.length;
    elements.totalCount.textContent = total;

    if (total === 0) {
        elements.cardWord.textContent = '無可用單字';
        elements.cardMeaning.textContent = '請新增更多單字後再開始。';
        elements.cardCounter.textContent = '0 / 0';
        elements.progressFill.style.width = '0%';
        return;
    }

    const currentWord = state.filteredWords[state.currentIndex];
    elements.cardWord.textContent = currentWord.word;
    elements.cardMeaning.textContent = currentWord.meaning;
    elements.cardCounter.textContent = `${state.currentIndex + 1} / ${total}`;
    updateProgressBar();
}

function updateProgressBar() {
    const total = vocabularyData.length;
    const learned = vocabularyData.filter(word => word.learned).length;
    const percent = total === 0 ? 0 : Math.round((learned / total) * 100);
    elements.progressFill.style.width = `${percent}%`;
    elements.learnedCount.textContent = learned;
    elements.statsLearned.textContent = learned;
    elements.statsProgress.textContent = `${percent}%`;
    elements.statsTodayCount.textContent = state.todayCount;
    elements.totalWords.textContent = total;
    elements.learnedCount.textContent = learned;
}

function renderWordList() {
    const keyword = elements.searchInput.value.trim().toLowerCase();
    const category = elements.listCategorySelect.value;
    const words = vocabularyData.filter(item => {
        const matchesCategory = !category || item.category === category;
        const matchesKeyword = item.word.toLowerCase().includes(keyword) || item.meaning.includes(keyword);
        return matchesCategory && matchesKeyword;
    });

    elements.wordList.innerHTML = words.map(item => {
        const categoryLabel = item.category === 'basic' ? '基礎' : item.category === 'intermediate' ? '中級' : '高級';
        return `
            <div class="word-item ${item.learned ? 'learned' : ''}">
                <div class="word-header">
                    <div class="word-text">${item.word}</div>
                    <div class="word-category">${categoryLabel}</div>
                </div>
                <div class="word-meaning">${item.meaning}</div>
                <div class="word-actions">
                    <button class="btn btn-primary" data-word="${item.word}">選這個卡片</button>
                </div>
            </div>
        `;
    }).join('');

    elements.wordList.querySelectorAll('.word-actions button').forEach(button => {
        button.addEventListener('click', () => {
            const chosenWord = button.dataset.word;
            const index = state.filteredWords.findIndex(item => item.word === chosenWord);
            if (index !== -1) {
                state.currentIndex = index;
                renderCard();
                window.location.hash = '#cards';
            }
        });
    });

    renderCategoryStats();
}

function renderCategoryStats() {
    const categories = ['basic', 'intermediate', 'advanced'];
    elements.categoryStats.innerHTML = categories.map(cat => {
        const words = vocabularyData.filter(item => item.category === cat);
        const learned = words.filter(item => item.learned).length;
        const label = cat === 'basic' ? '基礎' : cat === 'intermediate' ? '中級' : '高級';
        return `
            <div class="category-item">
                <strong>${label}：</strong> ${learned} / ${words.length}
            </div>
        `;
    }).join('');
}

function showPreviousCard() {
    if (state.filteredWords.length === 0) return;
    state.currentIndex = (state.currentIndex - 1 + state.filteredWords.length) % state.filteredWords.length;
    elements.currentCard.classList.remove('flipped');
    renderCard();
}

function showNextCard() {
    if (state.filteredWords.length === 0) return;
    state.currentIndex = (state.currentIndex + 1) % state.filteredWords.length;
    elements.currentCard.classList.remove('flipped');
    renderCard();
}

function shuffleWords() {
    for (let i = state.filteredWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.filteredWords[i], state.filteredWords[j]] = [state.filteredWords[j], state.filteredWords[i]];
    }
    state.currentIndex = 0;
}

function markCurrentWordAsLearned() {
    if (state.filteredWords.length === 0) return;
    const currentWord = state.filteredWords[state.currentIndex];
    const original = vocabularyData.find(item => item.word === currentWord.word);
    if (original && !original.learned) {
        original.learned = true;
        state.learnedCount = vocabularyData.filter(item => item.learned).length;
        state.todayCount += 1;
        saveWordsToStorage();
        renderCard();
        renderWordList();
    }
}

function resetLearningProgress() {
    vocabularyData.forEach(word => {
        word.learned = false;
    });
    state.todayCount = 0;
    saveWordsToStorage();
    renderCard();
    renderWordList();
}

function addNewWord() {
    const newWord = elements.newWord.value.trim();
    const newMeaning = elements.newMeaning.value.trim();
    const newCategory = elements.newCategory.value;

    if (!newWord || !newMeaning) {
        alert('請輸入單字與中文翻譯。');
        return;
    }

    const duplicate = vocabularyData.some(item => item.word.toLowerCase() === newWord.toLowerCase());
    if (duplicate) {
        alert('此單字已存在。');
        return;
    }

    const wordItem = {
        word: newWord,
        meaning: newMeaning,
        category: newCategory,
        learned: false
    };
    vocabularyData.push(wordItem);
    saveWordsToStorage();
    elements.addWordForm.reset();
    applyFilters();
    renderWordList();
    renderCard();
}

init();
