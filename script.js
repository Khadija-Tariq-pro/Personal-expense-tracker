let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let previousBalance = null;
let editingId = null;

const form = document.querySelector("#transaction-form");
const titleInput = document.querySelector("#title");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const formError = document.querySelector("#form-error");
const transactionList = document.querySelector("#transaction-list");
const emptyMessage = document.querySelector("#empty-message");
const totalIncomeElement = document.querySelector("#total-income");
const totalExpenseElement = document.querySelector("#total-expense");
const balanceElement = document.querySelector("#balance");
const balanceCard = document.querySelector(".balance");
const submitButton = form.querySelector('button[type="submit"]');


function formatDate(date) {
    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderTransactions(list) {
    transactionList.innerHTML = "";
    emptyMessage.hidden = list.length > 0;

    list.forEach((transaction) => {
        const row = document.createElement("tr");

        const values = [
            formatDate(transaction.date),
            transaction.title,
            capitalize(transaction.category),
            capitalize(transaction.type),
            transaction.amount.toLocaleString()
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        const actionCell = document.createElement("td");
        actionCell.innerHTML = `
            <button type="button" class="edit-btn" data-id="${transaction.id}" aria-label="Edit transaction"><i class="fa-regular fa-pen-to-square"></i></button>
            <button type="button" class="delete-btn" data-id="${transaction.id}" aria-label="Delete transaction"><i class="fa-solid fa-trash"></i></button>
        `;
        row.append(actionCell);

        transactionList.append(row);
    });
}
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
function calculateTotal(type) {
    return transactions
        .filter((transaction) => transaction.type === type)
        .reduce((total, transaction) => total + transaction.amount, 0);
}

function updateDashboard() {
    const income = calculateTotal("income");
    const expense = calculateTotal("expense");
    const balance = income - expense;

    totalIncomeElement.textContent = income.toLocaleString();
    totalExpenseElement.textContent = expense.toLocaleString();
    balanceElement.textContent = balance.toLocaleString();

    previousBalance = balance;
}
function refreshApp() {
    saveTransactions();
    applyControls();
    updateDashboard();
}
function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}
function resetForm() {
    editingId = null;
    form.reset();
    setDefaultDate();
    formError.textContent = "";
    submitButton.textContent = "Add Transaction";
}

function deleteTransaction(id) {
    transactions = transactions.filter((transaction) => transaction.id !== id);

    // If the deleted record was being edited, leave edit mode
    if (editingId === id) {
        resetForm();
    }

    refreshApp();
}

function editTransaction(id) {
    const transaction = transactions.find((item) => item.id === id);
    if (!transaction) return;

    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    editingId = id;
    formError.textContent = "";
    submitButton.textContent = "Save Changes";
    titleInput.focus();
}

transactionList.addEventListener("click", (evt) => {
    const button = evt.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.classList.contains("delete-btn")) {
        deleteTransaction(id);
    } else if (button.classList.contains("edit-btn")) {
        editTransaction(id);
    }
});
const searchInput = document.querySelector("#search");
const filterCategory = document.querySelector("#filter-category");
const filterType = document.querySelector("#filter-type");
const sortSelect = document.querySelector("#sort");
const clearButton = document.querySelector("#clear-filters");
function searchTransactions(list) {
    const text = searchInput.value.trim().toLowerCase();

    return list.filter((transaction) =>
        transaction.title.toLowerCase().includes(text)
    );
}

function filterTransactions(list) {
    const category = filterCategory.value;
    const type = filterType.value;

    return list.filter((transaction) => {
        const categoryMatches = category === "all" || transaction.category === category;
        const typeMatches = type === "all" || transaction.type === type;

        return categoryMatches && typeMatches;
    });
}

function sortTransactions(list) {
    const order = sortSelect.value;

    if (order === "high-low") {
        return [...list].sort((a, b) => b.amount - a.amount);
    }
    if (order === "low-high") {
        return [...list].sort((a, b) => a.amount - b.amount);
    }
    return list;
}

function applyControls() {
    const searched = searchTransactions(transactions);
    const filtered = filterTransactions(searched);
    const sorted = sortTransactions(filtered);

    emptyMessage.textContent = transactions.length === 0
        ? "No transactions yet."
        : "No matching transactions.";

    renderTransactions(sorted);
}

function clearControls() {
    searchInput.value = "";
    filterCategory.value = "all";
    filterType.value = "all";
    sortSelect.value = "default";
    applyControls();
}

searchInput.addEventListener("input", applyControls);
filterCategory.addEventListener("change", applyControls);
filterType.addEventListener("change", applyControls);
sortSelect.addEventListener("change", applyControls);
clearButton.addEventListener("click", clearControls);

// One listener on the form
form.addEventListener("submit", (evt) => {
    evt.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);

    if (title === "") {
        formError.textContent = "Please write a relevant title";
        return;
    }

    if (amount <= 0) {
        formError.textContent = "Amount must be greater than 0";
        return;
    }

    if (typeInput.value === "" || categoryInput.value === "" || dateInput.value === "") {
        formError.textContent = "Fill out all the fields";
        return;
    }

    const data = {
        title: title,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    if (editingId === null) {
        transactions.push({ id: Date.now(), ...data });
    } else {
        transactions = transactions.map((transaction) =>
            transaction.id === editingId ? { id: editingId, ...data } : transaction
        );
    }

    resetForm();
    refreshApp();
});
applyControls();
updateDashboard();
setDefaultDate();