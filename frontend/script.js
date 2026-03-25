const API = "http://localhost:5000/api/expenses";

// ================= DASHBOARD =================
async function loadDashboard() {
    try {
        const res = await fetch(API);
        const data = await res.json();

        let total = 0;
        let monthly = 0;
        let today = 0;

        const now = new Date();

        data.forEach(exp => {
            const amount = Number(exp.amount);
            const d = new Date(exp.date);

            total += amount;

            if (
                d.getMonth() === now.getMonth() &&
                d.getFullYear() === now.getFullYear()
            ) {
                monthly += amount;
            }

            if (d.toDateString() === now.toDateString()) {
                today += amount;
            }
        });

        document.getElementById("totalExpense").innerText = "₹" + total;
        document.getElementById("monthlyExpense").innerText = "₹" + monthly;
        document.getElementById("todayExpense").innerText = "₹" + today;

        generateInsights(data);

    } catch (err) {
        console.log("Dashboard error:", err);
    }
}

// ================= INSIGHTS =================
function generateInsights(data) {
    let total = 0;
    let categoryTotals = {};

    data.forEach(exp => {
        total += Number(exp.amount);

        if (!categoryTotals[exp.category]) {
            categoryTotals[exp.category] = 0;
        }

        categoryTotals[exp.category] += Number(exp.amount);
    });

    let maxCategory = "";
    let maxAmount = 0;

    for (let cat in categoryTotals) {
        if (categoryTotals[cat] > maxAmount) {
            maxAmount = categoryTotals[cat];
            maxCategory = cat;
        }
    }

    let message = "";

    if (total === 0) {
        message = "📊 Start adding expenses to see insights.";
    } else if (maxAmount > total * 0.5) {
        message = `⚠️ High spending detected on ${maxCategory}. Try to reduce it!`;
    } else {
        message = "✅ Your spending looks balanced!";
    }

    const box = document.getElementById("insightsBox");
    if (box) box.innerText = message;
}

// ================= ADD EXPENSE =================
async function addExpense() {
    try {
        const title = document.getElementById("title").value;
        const amount = document.getElementById("amount").value;
        const category = document.getElementById("category").value;
        const date = document.getElementById("date").value;

        if (!title || !amount || !category) {
            alert("Please fill all fields!");
            return;
        }

        await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, amount, category, date })
        });

        alert("Expense Added Successfully ✅");

        // redirect to view page
        window.location.href = "view.html";

    } catch (err) {
        console.log("Error adding expense:", err);
    }
}

// ================= LOAD EXPENSES =================
async function loadExpenses() {
    try {
        const res = await fetch(API);
        let data = await res.json();

        const list = document.getElementById("expenseList");
        if (!list) return;

        list.innerHTML = "";

        // sort latest first
        data.sort((a, b) => new Date(b.date) - new Date(a.date));

        // monthly total
        let currentMonth = new Date().getMonth();
        let currentYear = new Date().getFullYear();
        let total = 0;

        data.forEach(exp => {
            const d = new Date(exp.date);
            if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
                total += Number(exp.amount);
            }
        });

        const totalBox = document.getElementById("monthlyTotal");
        if (totalBox) {
            totalBox.innerText = "Total This Month: ₹" + total;
        }

        // display list
        data.forEach(exp => {
            const li = document.createElement("li");

            const formattedDate = exp.date
                ? new Date(exp.date).toLocaleDateString()
                : "No Date";

            li.innerHTML = `
                <div style="text-align:left;">
                    <strong style="font-size:18px;">${exp.title}</strong><br>
                    ₹${exp.amount} (${exp.category})<br>
                    📅 ${formattedDate}
                </div>

                <div>
                    <button onclick="deleteExpense('${exp._id}')">Delete</button>
                </div>
            `;

            list.appendChild(li);
        });

    } catch (err) {
        console.log("Error loading expenses:", err);
    }
}

// ================= DELETE =================
async function deleteExpense(id) {
    try {
        await fetch(`${API}/${id}`, { method: "DELETE" });

        alert("Deleted Successfully ❌");

        loadExpenses();

    } catch (err) {
        console.log("Error deleting:", err);
    }
}

// ================= FILTER BY DATE =================
async function filterByDate() {
    try {
        const selectedDate = document.getElementById("filterDate").value;

        const res = await fetch(API);
        let data = await res.json();

        const list = document.getElementById("expenseList");
        if (!list) return;

        list.innerHTML = "";

        data = data.filter(exp => {
            const expDate = new Date(exp.date).toISOString().split("T")[0];
            return expDate === selectedDate;
        });

        data.forEach(exp => {
            const li = document.createElement("li");

            const formattedDate = new Date(exp.date).toLocaleDateString();

            li.innerHTML = `
                <div style="text-align:left;">
                    <strong>${exp.title}</strong><br>
                    ₹${exp.amount} (${exp.category})<br>
                    📅 ${formattedDate}
                </div>

                <div>
                    <button onclick="deleteExpense('${exp._id}')">Delete</button>
                </div>
            `;

            list.appendChild(li);
        });

    } catch (err) {
        console.log("Error filtering:", err);
    }
}
