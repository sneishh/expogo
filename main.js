const linectx = document.getElementById("line-chart");
const piectx = document.getElementById("pie-chart").getContext("2d");


const addbtn = document.getElementById("btn");
const modal= document.querySelector(".modal");
const cancel = document.getElementById("close");
addbtn.addEventListener("click",()=>{
   modal.style.display ="flex";
})
cancel.addEventListener("click",()=>{
  modal.style.display ="none";
})

const piechart = new Chart(piectx, {
  type: "pie",
  data: {
    labels: ["Food", "Travel", "Shopping", "Bills", "Entertainment", "Health", "Travel", "Education", "Other"],
    datasets: [{
      data: [0, 0, 0, 0, 0, 0, 0, 0, 0],
      backgroundColor: ["#C66B94",  "#AD83C5", "#DF91AD", "#A94F78","#C6A0D5", "#D77C91", "#9B8ABF", "#E4B2C8","#B79AAA"]
    }]
  }
});

const addexpense= document.getElementById("addexpen");
const tablebody =document.getElementById("tabbody");
const searchInput = document.getElementById("searchInput");
const expense = document.getElementById("expen");
const amount = document.getElementById("amt");
const expensetype = document.getElementById("expentype");
const totalexpense= document.getElementById("totalexpen");
const monthlyincome= document.getElementById("monthincom");
const monthlyexpense = document.getElementById("monthexpen");
const savings = document.getElementById("savings");
const incomeform = document.getElementById("incomeform");
const incomeinput = document.getElementById("incomeinput");
const incomeModal = document.getElementById("incomeModal");
const incomeBtn = document.getElementById("incomeBtn");
const closeIncome = document.getElementById("closeIncome");
const allTransactionsBody = document.getElementById("allTransactionsBody");
let income = Number(localStorage.getItem("monthlyIncome")) || 0;

monthlyincome.innerText = "₹" + income;
let monthlyTotal = 0;
function updateSavings() {
    const netSavings = income - monthlyTotal;
    savings.innerText = "₹" + netSavings;
}
let total = Number(totalexpense.innerText.replace("",""));
const today = new Date();

const currentMonth =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

addexpense.addEventListener("submit", (event) => {

    event.preventDefault();

    const expensename = expense.value.trim();
    const expenseamount = Number(amount.value);
    const category = expensetype.value;
    const date = document.getElementById("expendate").value;
    if (expensename === "") {
    alert("Please enter an expense name");
    return;
}

if (!Number.isFinite(expenseamount) || expenseamount <= 0) {
    alert("Please enter a valid amount");
    return;
}

if (date === "") {
    alert("Please select a date");
    return;
}
const newTransaction = {
    name: expensename,
    amount: expenseamount,
    category: category,
    date: date
};
transactions.push(newTransaction);
saveTransactions();

    const newrow = document.createElement("tr");

    newrow.innerHTML = `
    <td>${expensename}</td>
    <td>${category}</td>
    <td>₹${expenseamount}</td>
    <td>${date}</td>
    <td><button class="del-btn">DELETE</button></td> `;

    tablebody.appendChild(newrow);
    const deletebtn = newrow.querySelector("button");
    deletebtn.addEventListener("click",()=>{
      total = total - Number(expenseamount);
      totalexpense.innerText = "₹" + total;
      if (date.slice(0, 7) === currentMonth) {
    monthlyTotal -= expenseamount;
    monthlyexpense.innerText = "₹" + monthlyTotal;
     }
     updateSavings();
     updateMonthlyChart(date, -expenseamount);
     const categoryIndex = piechart.data.labels.indexOf(category);

    if (categoryIndex !== -1) {
    piechart.data.datasets[0].data[categoryIndex] -= expenseamount;
    piechart.update();
    }
     newrow.remove();
   transactions = transactions.filter(item => item !== newTransaction);
   saveTransactions();
    });

    modal.style.display = "none";
    total = total+ Number(expenseamount);
      totalexpense.innerText = "₹" + total;
      if (date.slice(0, 7) === currentMonth) {
    monthlyTotal += expenseamount;
    monthlyexpense.innerText = "₹" + monthlyTotal;
}
updateSavings();

    const categoryIndex = piechart.data.labels.indexOf(category);
      if(categoryIndex !== -1){
    piechart.data.datasets[0].data[categoryIndex] += Number(expenseamount);
    piechart.update();
      }
    updateMonthlyChart(date, expenseamount);
    addexpense.reset();
});
// Open Income Modal
incomeBtn.addEventListener("click", () => {
    incomeModal.style.display = "flex";

    // Show previously saved income
    incomeinput.value = income || "";

    incomeinput.focus();
});

// Close Income Modal
closeIncome.addEventListener("click", () => {
    incomeModal.style.display = "none";
});

// Save Monthly Income
incomeform.addEventListener("submit", (event) => {

    event.preventDefault();

    const newIncome = Number(incomeinput.value);

    if (!Number.isFinite(newIncome) || newIncome < 0) {
        alert("Please enter a valid income");
        return;
    }

    income = newIncome;

    // Save income in localStorage
    localStorage.setItem("monthlyIncome", income);

    // Update dashboard
    monthlyincome.innerText = "₹" + income;

    updateSavings();

    // Close modal
    incomeModal.style.display = "none";

    incomeform.reset();
});

const monthlyExpenses = Array(12).fill(0);
const lineChart = new Chart(linectx,{
    type: "line",
    data:{
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
         "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        datasets:[{
            label:"Expenses",
            data: monthlyExpenses,
            borderColor: "#3b82f6",
            tension:0.3
         }]
        
    }
})

function updateMonthlyChart(date, amount) {
    const monthIndex = new Date(date + "T00:00:00").getMonth();

    monthlyExpenses[monthIndex] += amount;

    lineChart.update();
}
function loadTransactions() {
    total = 0;
    monthlyTotal = 0;

    totalexpense.innerText = "₹0";
    monthlyexpense.innerText = "₹0";

    piechart.data.datasets[0].data.fill(0);
    monthlyExpenses.fill(0);

    transactions.forEach(transaction => {
        const { name, amount, category, date } = transaction;

        const newrow = document.createElement("tr");

        newrow.innerHTML = `
            <td>${name}</td>
            <td>${category}</td>
            <td>₹${amount}</td>
            <td>${date}</td>
            <td><button class="del-btn">DELETE</button></td>
        `;

        tablebody.appendChild(newrow);

        total += amount;

        if (date.slice(0, 7) === currentMonth) {
            monthlyTotal += amount;
        }

        const categoryIndex = piechart.data.labels.indexOf(category);

        if (categoryIndex !== -1) {
            piechart.data.datasets[0].data[categoryIndex] += amount;
        }

        updateMonthlyChart(date, amount);

        const deletebtn = newrow.querySelector("button");

        deletebtn.addEventListener("click", () => {
            total -= amount;

            if (date.slice(0, 7) === currentMonth) {
                monthlyTotal -= amount;
            }

            transactions = transactions.filter(
                item => item !== transaction
            );

            saveTransactions();

            updateMonthlyChart(date, -amount);

            if (categoryIndex !== -1) {
                piechart.data.datasets[0].data[categoryIndex] -= amount;
            }

            newrow.remove();

            totalexpense.innerText = "₹" + total;
            monthlyexpense.innerText = "₹" + monthlyTotal;

            updateSavings();
            piechart.update();
        });
    });

    totalexpense.innerText = "₹" + total;
    monthlyexpense.innerText = "₹" + monthlyTotal;

    updateSavings();
    piechart.update();
}

loadTransactions();

// Display transactions on Transactions page

function displayAllTransactions() {

    allTransactionsBody.innerHTML = "";

    transactions.forEach(transaction => {

        const newrow = document.createElement("tr");

        newrow.innerHTML = `
            <td>${transaction.name}</td>
            <td>${transaction.category}</td>
            <td>Expense</td>
            <td>₹${transaction.amount}</td>
            <td>${transaction.date}</td>
            <td>—</td>
        `;

        allTransactionsBody.appendChild(newrow);

    });

}
displayAllTransactions();
// Search Transactions
searchInput.addEventListener("input", () => {

    const searchTerm = searchInput.value.toLowerCase();

    const rows = tablebody.querySelectorAll("tr");

    rows.forEach(row => {

        const expenseName = row.cells[0].textContent.toLowerCase();

        if (expenseName.includes(searchTerm)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }

    });

});
// Page Navigation
const homeNav = document.getElementById("homeNav");
const transactionsNav = document.getElementById("transactionsNav");

const homePage = document.getElementById("homePage");
const transactionsPage = document.getElementById("transactionsPage");

transactionsNav.addEventListener("click", () => {
    homePage.style.display = "none";
    transactionsPage.style.display = "block";

    homeNav.classList.remove("active");
    transactionsNav.classList.add("active");
});

homeNav.addEventListener("click", () => {
    transactionsPage.style.display = "none";
    homePage.style.display = "block";

    transactionsNav.classList.remove("active");
    homeNav.classList.add("active");
});