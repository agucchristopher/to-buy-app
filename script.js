document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('todo-list');
    const inputName = document.getElementById('new-item');
    const inputPrice = document.getElementById('new-price');
    const inputQty = document.getElementById('new-qty');
    const addBtn = document.getElementById('add-btn');
    const emptyState = document.getElementById('empty-state');
    const totalCountSpan = document.getElementById('total-count');
    const totalPriceSpan = document.getElementById('total-price');

    // Load from local storage
    let items = JSON.parse(localStorage.getItem('tobuy-items')) || [];

    function save() {
        localStorage.setItem('tobuy-items', JSON.stringify(items));
        render();
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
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
                
                // Calculate item total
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
                                ${item.qty}x ${item.price ? '@ $' + item.price : ''} 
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

        totalCountSpan.innerText = `${items.filter(i => !i.completed).length} items to buy`;
        totalPriceSpan.innerText = `Est. Cost: ${formatCurrency(totalPrice)}`;
    }

    window.addItem = () => {
        const name = inputName.value.trim();
        const price = parseFloat(inputPrice.value);
        const qty = parseInt(inputQty.value) || 1;

        if (!name) {
            inputName.focus();
            // Animation for error?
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
        inputName.value = '';
        inputPrice.value = '';
        inputQty.value = '1';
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
    inputName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });
    inputPrice.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });
    inputQty.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });

    // Initial render
    render();
});
