document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const list = document.getElementById('todo-list');
    const inputName = document.getElementById('new-item');
    const inputPrice = document.getElementById('new-price');
    const inputQty = document.getElementById('new-qty');
    const addBtn = document.getElementById('add-btn');
    const emptyState = document.getElementById('empty-state');
    const totalCountSpan = document.getElementById('total-count');
    const totalPriceSpan = document.getElementById('total-price');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const currencySelect = document.getElementById('currency-select');

    // State
    let items = JSON.parse(localStorage.getItem('tobuy-items')) || [];
    let currentCurrency = localStorage.getItem('tobuy-currency') || 'USD';
    let currentTheme = localStorage.getItem('tobuy-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    // Icons
    const moonIcon = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    const sunIcon = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';

    // Initialization
    function init() {
        applyTheme(currentTheme);
        currencySelect.value = currentCurrency;
        render();
    }

    // --- Theming ---
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        themeIcon.innerHTML = theme === 'dark' ? sunIcon : moonIcon;
        localStorage.setItem('tobuy-theme', theme);
    }

    themeToggle.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(currentTheme);
    });

    // --- Currency ---
    currencySelect.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        localStorage.setItem('tobuy-currency', currentCurrency);
        render(); // Re-render to update prices
    });

    function formatCurrency(amount) {
        const locale = currentCurrency === 'NGN' ? 'en-NG' : 'en-US';
        return new Intl.NumberFormat(locale, { style: 'currency', currency: currentCurrency }).format(amount);
    }

    // --- Core Logic ---
    function save() {
        localStorage.setItem('tobuy-items', JSON.stringify(items));
        render();
    }

    function render() {
        list.innerHTML = '';

        let totalQty = 0;
        let totalPrice = 0;

        if (items.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            items.forEach(item => {
                const li = document.createElement('li');
                li.className = `todo-item ${item.completed ? 'completed' : ''}`;

                const itemTotal = (parseFloat(item.price) || 0) * (parseInt(item.qty) || 1);
                totalQty += parseInt(item.qty) || 0;

                if (!item.completed) {
                    totalPrice += itemTotal;
                }

                li.innerHTML = `
                    <div class="item-content">
                        <div class="checkbox ${item.completed ? 'checked' : ''}" onclick="toggleItem('${item.id}')">
                            ${item.completed ? '✓' : ''}
                        </div>
                        <div class="item-text" onclick="toggleItem('${item.id}')">
                            <span class="item-name">${item.name}</span>
                            <span class="item-details">
                                ${item.qty}x ${item.price ? '@ ' + formatCurrency(item.price) : ''} 
                                ${item.price ? ' = ' + formatCurrency(itemTotal) : ''}
                            </span>
                        </div>
                    </div>
                    <button class="delete-btn" onclick="deleteItem('${item.id}')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                `;
                list.appendChild(li);
            });
        }

        const activeCount = items.filter(i => !i.completed).length;
        totalCountSpan.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} to buy`;
        totalPriceSpan.innerText = `Est. Cost: ${formatCurrency(totalPrice)}`;
    }

    // --- Actions ---
    window.addItem = () => {
        const name = inputName.value.trim();
        const price = parseFloat(inputPrice.value);
        const qty = parseInt(inputQty.value) || 1;

        if (!name) {
            inputName.focus();
            inputName.parentElement.style.animation = 'shake 0.3s ease-in-out';
            setTimeout(() => inputName.parentElement.style.animation = '', 300);
            return;
        }

        const newItem = {
            id: Date.now().toString(),
            name,
            price: price || 0,
            qty,
            completed: false
        };

        items.unshift(newItem);

        // Reset inputs but keep focus on name for rapid entry
        inputName.value = '';
        inputPrice.value = '';
        inputQty.value = '1';
        inputName.focus();

        save();
    };

    window.toggleItem = (id) => {
        const item = items.find(i => i.id === id);
        if (item) {
            item.completed = !item.completed;
            save();
        }
    };

    window.deleteItem = (id) => {
        items = items.filter(i => i.id !== id);
        save();
    };

    // Event listeners
    addBtn.addEventListener('click', addItem);

    // Allow Enter key to submit from any field
    [inputName, inputPrice, inputQty].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addItem();
        });
    });

    // Start
    init();
});
