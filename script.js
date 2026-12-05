// DAILY EXPENSE TRACKER

let dailyRecords = {};

let expenseChart = null;


// GET TODAY'S DATE
function GetTodayDate() {
    let today = new Date();

    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");
    let day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// LOAD SAVED RECORDS
function LoadRecords() {
    try {
        dailyRecords = JSON.parse(
            localStorage.getItem("dailyExpenseRecords")
        ) || {};
    } catch (error) {
        dailyRecords = {};
        alert("Saved records could not be loaded.");
    }
}


// SAVE RECORDS
function SaveRecords() {
    localStorage.setItem(
        "dailyExpenseRecords",
        JSON.stringify(dailyRecords)
    );
}


// GET SELECTED DATE
function GetSelectedDate() {
    return document.getElementById("selectedDate").value;
}


// GET OR CREATE DAILY RECORD
function GetDailyRecord(date) {

    if (!dailyRecords[date]) {
        dailyRecords[date] = {
            budget: 0,
            expenses: []
        };
    }

    return dailyRecords[date];
}


// SET DAILY BUDGET
function SetBudget() {

    let date = GetSelectedDate();

    let budgetInput =
        document.getElementById("BudgetAmount").value;

    if (
        budgetInput === "" ||
        !Number.isFinite(Number(budgetInput)) ||
        Number(budgetInput) <= 0
    ) {
        alert("Please enter a valid budget!");
        return;
    }

    let record = GetDailyRecord(date);

    // ONE BUDGET PER DAY
    record.budget = Number(budgetInput);

    SaveRecords();

    UpdateDashboard();

    document.getElementById("BudgetAmount").value = "";

    alert("Daily budget saved successfully!");
}


// CALCULATE DAILY TOTAL
function GetDailyTotal(record) {

    return record.expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );
}


// UPDATE DASHBOARD
function UpdateDashboard() {

    let date = GetSelectedDate();

    let record = GetDailyRecord(date);

    let total = GetDailyTotal(record);

    let savings = record.budget - total;

    document.getElementById("totalExpenses").textContent =
        total.toFixed(2);

    document.getElementById("dailyBudgetDisplay").textContent =
        record.budget.toFixed(2);

    document.getElementById("remainingBudget").textContent =
        savings.toFixed(2);

    let balanceCard = document.querySelector(".balance-card");

    if (savings < 0) {
        balanceCard.querySelector(".balance-note").textContent =
            "You exceeded your daily budget!";
    } else {
        balanceCard.querySelector(".balance-note").textContent =
            "Daily budget minus daily expenses";
    }

    document.getElementById("expenseDateLabel").textContent =
        "Date: " + date;

    RenderExpenses();

    RenderHistory();

    UpdateExpenseChart();
}


// ADD EXPENSE
function AddExpense() {

    let date = GetSelectedDate();

    let name =
        document.getElementById("ExpenseName").value.trim();

    let amount =
        document.getElementById("ExpenseAmount").value;

    if (name === "") {
        alert("Please enter an expense name!");
        return;
    }

    if (
        amount === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
    ) {
        alert("Please enter a valid amount!");
        return;
    }

    let record = GetDailyRecord(date);

    let expense = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: name,
        amount: Number(amount)
    };

    record.expenses.push(expense);

    SaveRecords();

    document.getElementById("ExpenseName").value = "";
    document.getElementById("ExpenseAmount").value = "";

    UpdateDashboard();
}


// EDIT EXPENSE
function EditExpense(date, expenseId) {

    let record = GetDailyRecord(date);

    let expense = record.expenses.find(
        item => item.id === expenseId
    );

    if (!expense) {
        return;
    }

    let newName = prompt(
        "Enter the new expense name:",
        expense.name
    );

    if (newName === null) {
        return;
    }

    let newAmount = prompt(
        "Enter the new amount:",
        expense.amount
    );

    if (newAmount === null) {
        return;
    }

    newName = newName.trim();

    if (
        newName === "" ||
        newAmount.trim() === "" ||
        !Number.isFinite(Number(newAmount)) ||
        Number(newAmount) <= 0
    ) {
        alert("Invalid input!");
        return;
    }

    expense.name = newName;
    expense.amount = Number(newAmount);

    SaveRecords();

    UpdateDashboard();
}


// DELETE EXPENSE
function DeleteExpense(date, expenseId) {

    let record = GetDailyRecord(date);

    let confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) {
        return;
    }

    record.expenses = record.expenses.filter(
        item => item.id !== expenseId
    );

    SaveRecords();

    UpdateDashboard();
}


// DISPLAY EXPENSES
function RenderExpenses() {

    let date = GetSelectedDate();

    let record = GetDailyRecord(date);

    let expenseList = document.getElementById("ExpenseList");

    expenseList.innerHTML = "";

    if (record.expenses.length === 0) {

        let message = document.createElement("li");

        message.className = "empty-message";

        message.textContent = "No expenses recorded for this day.";

        expenseList.appendChild(message);

        return;
    }

    record.expenses.forEach(item => {

        let expense = document.createElement("li");

        let expenseText = document.createElement("span");

        expenseText.textContent =
            item.name + " - ₱" + item.amount.toFixed(2);

        let editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.onclick = function() {
            EditExpense(date, item.id);
        };

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            DeleteExpense(date, item.id);
        };

        expense.appendChild(expenseText);
        expense.appendChild(editButton);
        expense.appendChild(deleteButton);

        expenseList.appendChild(expense);

    });
}


// DISPLAY DAILY HISTORY
function RenderHistory() {

    let historyList = document.getElementById("historyList");

    historyList.innerHTML = "";

    let dates = Object.keys(dailyRecords).sort().reverse();

    if (dates.length === 0) {

        historyList.textContent = "No daily records yet.";

        return;
    }

    dates.forEach(date => {

        let record = dailyRecords[date];

        let total = GetDailyTotal(record);

        let savings = record.budget - total;

        let historyItem = document.createElement("div");

        historyItem.className = "history-item";

        let heading = document.createElement("h3");

        heading.textContent = date;

        let budgetText = document.createElement("p");

        budgetText.textContent =
            "Daily Budget: ₱" + record.budget.toFixed(2);

        let expenseText = document.createElement("p");

        expenseText.textContent =
            "Total Expenses: ₱" + total.toFixed(2);

        let savingsText = document.createElement("p");

        savingsText.textContent =
            (savings >= 0 ? "Money Saved: ₱" : "Over Budget: ₱") +
            Math.abs(savings).toFixed(2);

        savingsText.className =
            savings >= 0 ? "saved-amount" : "overspent";

        let viewButton = document.createElement("button");

        viewButton.textContent = "View Day";

        viewButton.onclick = function() {

            document.getElementById("selectedDate").value = date;

            UpdateDashboard();

        };

        historyItem.appendChild(heading);
        historyItem.appendChild(budgetText);
        historyItem.appendChild(expenseText);
        historyItem.appendChild(savingsText);
        historyItem.appendChild(viewButton);

        historyList.appendChild(historyItem);

    });
}


// UPDATE GRAPH
function UpdateExpenseChart() {

    let dates = Object.keys(dailyRecords).sort();

    let budgets = [];

    let expenses = [];

    let savings = [];

    dates.forEach(date => {

        let record = dailyRecords[date];

        let total = GetDailyTotal(record);

        budgets.push(record.budget);

        expenses.push(total);

        savings.push(record.budget - total);

    });


    let chartCanvas = document.getElementById("expenseChart");

    if (expenseChart) {

        expenseChart.data.labels = dates;

        expenseChart.data.datasets[0].data = budgets;

        expenseChart.data.datasets[1].data = expenses;

        expenseChart.data.datasets[2].data = savings;

        expenseChart.update();

        return;
    }


    expenseChart = new Chart(chartCanvas, {

        type: "bar",

        data: {

            labels: dates,

            datasets: [

                {
                    label: "Daily Budget",
                    data: budgets,
                    backgroundColor: "#a66df5"
                },

                {
                    label: "Expenses",
                    data: expenses,
                    backgroundColor: "#f97316"
                },

                {
                    label: "Savings",
                    data: savings,
                    backgroundColor: "#22c55e"
                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: function(value) {
                            return "₱" + value;
                        }
                    }
                }

            },

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return context.dataset.label + ": ₱" +
                                Number(context.raw).toFixed(2);

                        }

                    }

                }

            }

        }

    });

}


// CHANGE SELECTED DATE
document.getElementById("selectedDate").addEventListener(
    "change",
    function() {

        UpdateDashboard();

    }
);


// INITIALIZE SYSTEM
LoadRecords();

document.getElementById("selectedDate").value = GetTodayDate();

UpdateDashboard();