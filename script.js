class LotterySystem {
    constructor() {
        // 奖项配置 (总人数50人)
        this.prizes = [
            { name: '一等奖', level: 1, count: 1, icon: '🥇', title: '豪华大奖', desc: '恭喜获得一等奖！价值最高的豪华奖品！', class: 'first-prize' },
            { name: '二等奖', level: 2, count: 2, icon: '🥈', title: '精美礼品', desc: '恭喜获得二等奖！精美的实用礼品！', class: 'second-prize' },
            { name: '三等奖', level: 3, count: 5, icon: '🥉', title: '实用好礼', desc: '恭喜获得三等奖！非常实用的奖品！', class: 'third-prize' },
            { name: '四等奖', level: 4, count: 10, icon: '🎁', title: '温馨奖品', desc: '恭喜获得四等奖！温馨实用的奖品！', class: 'fourth-prize' },
            { name: '五等奖', level: 5, count: 32, icon: '🌟', title: '参与纪念', desc: '恭喜获得五等奖！感谢您的参与纪念品！', class: 'fifth-prize' }
        ];

        this.availablePrizes = [...this.prizes];
        this.userResults = new Map(); // 存储用户抽奖结果
        this.isDrawing = false;

        this.initializeElements();
        this.bindEvents();
        this.loadResults();
    }

    initializeElements() {
        this.userIdInput = document.getElementById('userId');
        this.checkBtn = document.getElementById('checkBtn');
        this.lotteryArea = document.getElementById('lotteryArea');
        this.currentUserId = document.getElementById('currentUserId');
        this.drawBtn = document.getElementById('drawBtn');
        this.lotteryWheel = document.getElementById('lotteryWheel');
        this.result = document.getElementById('result');
        this.successMessage = document.getElementById('successMessage');
        this.historySection = document.getElementById('historySection');
    }

    bindEvents() {
        this.checkBtn.addEventListener('click', () => this.checkUserId());
        this.drawBtn.addEventListener('click', () => this.startDraw());
        this.userIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkUserId();
        });
        this.lotteryWheel.addEventListener('click', () => {
            if (!this.isDrawing && this.drawBtn.disabled === false) {
                this.startDraw();
            }
        });
    }

    checkUserId() {
        const userId = parseInt(this.userIdInput.value);

        if (!userId || userId < 1 || userId > 50) {
            alert('请输入有效的参与编号 (1-50)！');
            return;
        }

        if (this.userResults.has(userId)) {
            const result = this.userResults.get(userId);
            this.showResult(result, userId);
            return;
        }

        this.currentUserId.textContent = userId;
        this.userIdInput.disabled = true;
        this.checkBtn.disabled = true;
        this.lotteryArea.classList.remove('hidden');
        this.historySection.classList.remove('hidden');

        // 自动聚焦到抽奖按钮
        setTimeout(() => {
            this.drawBtn.focus();
        }, 100);
    }

    async startDraw() {
        if (this.isDrawing) return;

        const userId = parseInt(this.currentUserId.textContent);

        if (this.userResults.has(userId)) {
            this.showResult(this.userResults.get(userId), userId);
            return;
        }

        this.isDrawing = true;
        this.drawBtn.disabled = true;
        this.drawBtn.textContent = '抽奖中...';
        this.lotteryWheel.classList.add('spinning');
        this.result.classList.add('hidden');

        // 模拟抽奖过程，增加悬念
        await this.sleep(2000);

        const prize = this.drawPrize();
        const result = {
            userId: userId,
            prize: prize,
            timestamp: new Date().toLocaleString()
        };

        this.userResults.set(userId, result);
        this.saveResults();

        this.lotteryWheel.classList.remove('spinning');
        this.showPrizeResult(prize, userId);

        this.isDrawing = false;
        this.drawBtn.disabled = true;
        this.drawBtn.textContent = '抽奖完成';
    }

    drawPrize() {
        // 获取还有剩余的奖项
        const available = this.availablePrizes.filter(prize => prize.count > 0);

        if (available.length === 0) {
            return this.prizes[this.prizes.length - 1]; // 返回最后一个奖项作为保底
        }

        // 随机选择一个奖项
        const randomIndex = Math.floor(Math.random() * available.length);
        const selectedPrize = available[randomIndex];

        // 减少该奖项的剩余数量
        const prizeIndex = this.availablePrizes.findIndex(p =>
            p.name === selectedPrize.name && p.level === selectedPrize.level
        );
        if (prizeIndex !== -1) {
            this.availablePrizes[prizeIndex].count--;
        }

        return selectedPrize;
    }

    showPrizeResult(prize, userId) {
        const prizeIcon = document.getElementById('prizeIcon');
        const prizeTitle = document.getElementById('prizeTitle');
        const prizeDesc = document.getElementById('prizeDesc');
        const prizeLevel = document.getElementById('prizeLevel');

        prizeIcon.textContent = prize.icon;
        prizeTitle.textContent = prize.title;
        prizeDesc.textContent = prize.desc;
        prizeLevel.textContent = `第${userId}号 - ${prize.name}`;
        prizeLevel.className = `prize-level ${prize.class}`;

        this.result.classList.remove('hidden');

        // 显示成功消息
        setTimeout(() => {
            this.successMessage.classList.remove('hidden');
            setTimeout(() => {
                this.successMessage.classList.add('hidden');
            }, 2000);
        }, 1000);

        // 滚动到结果区域
        this.result.scrollIntoView({ behavior: 'smooth' });
    }

    showResult(result, userId) {
        this.currentUserId.textContent = userId;
        this.drawBtn.disabled = true;
        this.drawBtn.textContent = '已抽奖';
        this.lotteryWheel.classList.add('spinning');

        setTimeout(() => {
            this.showPrizeResult(result.prize, userId);
            this.lotteryWheel.classList.remove('spinning');
        }, 500);
    }

    saveResults() {
        try {
            localStorage.setItem('lotteryResults', JSON.stringify([...this.userResults]));
            localStorage.setItem('availablePrizes', JSON.stringify(this.availablePrizes));
        } catch (e) {
            console.log('无法保存到本地存储:', e);
        }
    }

    loadResults() {
        try {
            const savedResults = localStorage.getItem('lotteryResults');
            const savedPrizes = localStorage.getItem('availablePrizes');

            if (savedResults) {
                this.userResults = new Map(JSON.parse(savedResults));
            }

            if (savedPrizes) {
                this.availablePrizes = JSON.parse(savedPrizes);
            }
        } catch (e) {
            console.log('无法从本地存储加载:', e);
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 页面加载完成后初始化抽奖系统
document.addEventListener('DOMContentLoaded', () => {
    new LotterySystem();
});

// 添加一些实用功能
document.addEventListener('keydown', (e) => {
    // ESC键重置输入（用于测试）
    if (e.key === 'Escape') {
        document.getElementById('userId').value = '';
        document.getElementById('userId').disabled = false;
        document.getElementById('checkBtn').disabled = false;
        document.getElementById('lotteryArea').classList.add('hidden');
        document.getElementById('result').classList.add('hidden');
        document.getElementById('successMessage').classList.add('hidden');
    }
});