// 導航功能
document.addEventListener('DOMContentLoaded', function() {
    // 漢堡選單功能
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }

    // 文化卡片點擊功能
    const cultureCards = document.querySelectorAll('.culture-card');
    cultureCards.forEach(card => {
        card.addEventListener('click', function() {
            const cultureType = this.getAttribute('data-culture');
            showCultureDetail(cultureType);
        });
    });

    // 導航連結平滑滾動和活動狀態
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有活動狀態
            navItems.forEach(link => link.classList.remove('active'));
            
            // 添加當前活動狀態
            this.classList.add('active');
            
            // 平滑滾動到目標
            const targetId = this.getAttribute('href');
            if (targetId) {
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }

            // 關閉移動菜單
            const navLinks = document.querySelector('.nav-links');
            if (navLinks) {
                navLinks.classList.remove('active');
            }
        });
    });

    // 聯絡表單提交
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            // 驗證表單
            if (name && email && message) {
                showNotification('感謝您的訊息！我們會盡快回覆您。', 'success');
                this.reset();
            } else {
                showNotification('請填寫所有必要欄位。', 'error');
            }
        });
    }

    // 頁面滾動時更新導航活動狀態
    window.addEventListener('scroll', updateNavOnScroll);

    // 添加動畫效果到文化卡片
    observeElements();
});

// 顯示文化詳細信息
function showCultureDetail(cultureType) {
    // 隱藏所有詳細內容
    const allDetails = document.querySelectorAll('.culture-detail-content');
    allDetails.forEach(detail => {
        detail.style.display = 'none';
    });
    
    // 顯示選中的詳細內容
    const selectedDetail = document.getElementById(cultureType + '-detail');
    if (selectedDetail) {
        selectedDetail.style.display = 'block';
        
        // 平滑滾動到詳細區域
        document.querySelector('.culture-details').scrollIntoView({ behavior: 'smooth' });
    }
}

// 顯示通知訊息
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 5px;
        background-color: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
        color: white;
        z-index: 1000;
        font-weight: 600;
        animation: slideInRight 0.5s ease;
        box-shadow: 0 3px 15px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(notification);
    
    // 3秒後移除通知
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

// 更新導航活動狀態
function updateNavOnScroll() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
}

// 動畫觀察器 - 當元素進入視口時添加動畫
function observeElements() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // 觀察所有文化卡片和詳細項目
    document.querySelectorAll('.culture-card, .detail-item, .tradition-card').forEach(element => {
        observer.observe(element);
    });
}

// 添加CSS動畫樣式（如果需要）
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

// 添加平滑滾動偏移（針對固定導航欄）
window.addEventListener('hashchange', function() {
    const element = document.querySelector(window.location.hash);
    if (element) {
        const navHeight = document.querySelector('.navbar').offsetHeight;
        const yOffset = -navHeight;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({top: y, behavior: 'smooth'});
    }
});

// 延遲載入圖像優化（如果有圖像）
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// 控制台問候信息
console.log('%c歡迎來到國際文化網站！', 'font-size: 20px; color: #4a90e2; font-weight: bold;');
console.log('%c探索世界各地的文化多樣性', 'font-size: 14px; color: #f39c12;');

// 射擊遊戲邏輯
const gameState = {
    canvas: null,
    ctx: null,
    width: 800,
    height: 450,
    score: 0,
    targetsLeft: 10,
    targets: [],
    bullets: [],
    active: false,
    lastSpawnTime: 0,
    spawnInterval: 1400,
    hitCount: 0,
    maxTargets: 10,
    animationFrameId: null,
};

function initGame() {
    gameState.canvas = document.getElementById('gameCanvas');
    if (!gameState.canvas) return;

    gameState.ctx = gameState.canvas.getContext('2d');
    gameState.width = gameState.canvas.width;
    gameState.height = gameState.canvas.height;

    gameState.canvas.addEventListener('click', function(event) {
        if (!gameState.active) {
            showGameMessage('請先按「開始遊戲」！');
            return;
        }
        const rect = gameState.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        createBullet(x, y);
    });

    document.getElementById('startGame').addEventListener('click', startGame);
    document.getElementById('resetGame').addEventListener('click', resetGame);
    drawGameBackground();
}

function startGame() {
    gameState.score = 0;
    gameState.targetsLeft = gameState.maxTargets;
    gameState.targets = [];
    gameState.bullets = [];
    gameState.active = true;
    gameState.lastSpawnTime = 0;
    gameState.hitCount = 0;
    updateGameInfo();
    showGameMessage('遊戲開始！點擊畫面發射子彈。');
    if (!gameState.animationFrameId) {
        gameState.animationFrameId = requestAnimationFrame(gameLoop);
    }
}

function resetGame() {
    gameState.active = false;
    gameState.targets = [];
    gameState.bullets = [];
    gameState.score = 0;
    gameState.targetsLeft = gameState.maxTargets;
    gameState.hitCount = 0;
    updateGameInfo();
    showGameMessage('已重新開始，按「開始遊戲」即可再次挑戰。');
    if (gameState.animationFrameId) {
        cancelAnimationFrame(gameState.animationFrameId);
        gameState.animationFrameId = null;
    }
    drawGameBackground();
}

function createBullet(x, y) {
    gameState.bullets.push({
        x: gameState.width / 2,
        y: gameState.height - 30,
        targetX: x,
        targetY: y,
        radius: 5,
        speed: 8,
    });
}

function spawnTarget() {
    const radius = 22;
    const y = 60 + Math.random() * 220;
    const speed = 2 + Math.random() * 1.8;
    gameState.targets.push({
        x: gameState.width + radius,
        y,
        radius,
        speed,
        color: '#f39c12',
    });
}

function gameLoop(timestamp) {
    if (!gameState.active) {
        gameState.animationFrameId = null;
        return;
    }

    if (timestamp - gameState.lastSpawnTime > gameState.spawnInterval && gameState.hitCount + gameState.targets.length < gameState.maxTargets) {
        spawnTarget();
        gameState.lastSpawnTime = timestamp;
    }

    updateGameObjects();
    drawGameObjects();

    if (gameState.targetsLeft <= 0) {
        endGame(true);
        return;
    }

    if (gameState.targets.some(target => target.x + target.radius < 0)) {
        endGame(false);
        return;
    }

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function updateGameObjects() {
    //  更新子彈位置
    gameState.bullets = gameState.bullets.filter(bullet => bullet.y > -20);
    gameState.bullets.forEach(bullet => {
        const dx = bullet.targetX - bullet.x;
        const dy = bullet.targetY - bullet.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 1) {
            bullet.x += (dx / distance) * bullet.speed;
            bullet.y += (dy / distance) * bullet.speed;
        } else {
            bullet.y -= bullet.speed;
        }
    });

    // 更新目標位置
    gameState.targets.forEach(target => {
        target.x -= target.speed;
    });

    // 碰撞檢測
    gameState.bullets.forEach((bullet, bIndex) => {
        gameState.targets.forEach((target, tIndex) => {
            const dx = bullet.x - target.x;
            const dy = bullet.y - target.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < bullet.radius + target.radius) {
                gameState.bullets.splice(bIndex, 1);
                gameState.targets.splice(tIndex, 1);
                gameState.score += 10;
                gameState.targetsLeft -= 1;
                gameState.hitCount += 1;
                updateGameInfo();
            }
        });
    });
}

function drawGameBackground() {
    if (!gameState.ctx) return;
    gameState.ctx.clearRect(0, 0, gameState.width, gameState.height);
    gameState.ctx.fillStyle = '#0b1520';
    gameState.ctx.fillRect(0, 0, gameState.width, gameState.height);
    gameState.ctx.fillStyle = '#1f3a55';
    gameState.ctx.fillRect(0, gameState.height - 30, gameState.width, 30);
    gameState.ctx.fillStyle = '#ffffff';
    gameState.ctx.font = '18px sans-serif';
    gameState.ctx.fillText('點擊畫面發射', 20, gameState.height - 10);
}

function drawGameObjects() {
    if (!gameState.ctx) return;
    drawGameBackground();

    // 繪製子彈
    gameState.bullets.forEach(bullet => {
        gameState.ctx.beginPath();
        gameState.ctx.fillStyle = '#ffffff';
        gameState.ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        gameState.ctx.fill();
    });

    // 繪製目標
    gameState.targets.forEach(target => {
        gameState.ctx.beginPath();
        gameState.ctx.fillStyle = target.color;
        gameState.ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
        gameState.ctx.fill();
        gameState.ctx.strokeStyle = '#ffffff';
        gameState.ctx.lineWidth = 3;
        gameState.ctx.stroke();
    });

    // 繪製發射器
    gameState.ctx.fillStyle = '#ecf0f1';
    gameState.ctx.fillRect(gameState.width / 2 - 28, gameState.height - 24, 56, 16);
    gameState.ctx.fillStyle = '#2980b9';
    gameState.ctx.fillRect(gameState.width / 2 - 14, gameState.height - 42, 28, 18);
}

function updateGameInfo() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('targetsLeft').textContent = gameState.targetsLeft;
}

function showGameMessage(text) {
    const messageElement = document.getElementById('gameMessage');
    if (messageElement) {
        messageElement.textContent = text;
    }
}

function endGame(victory) {
    gameState.active = false;
    if (gameState.animationFrameId) {
        cancelAnimationFrame(gameState.animationFrameId);
        gameState.animationFrameId = null;
    }

    if (victory) {
        showGameMessage('恭喜！你已擊中所有目標。按重新開始再挑戰一次！');
    } else {
        showGameMessage('任務失敗：目標飛離畫面。按重新開始再試一次。');
    }
}

document.addEventListener('DOMContentLoaded', initGame);
