# DPSI-lost-and-found


<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>DPS Lost & Found</title>

<style>

* {

    margin: 0;

    padding: 0;

    box-sizing: border-box;

}

body {

    font-family: Arial, sans-serif;

    background: #f8f7f3;

    color: #203d34;

}

nav {

    padding: 25px 8%;

    display: flex;

    justify-content: space-between;

    align-items: center;

}

.logo {

    font-weight: bold;

    letter-spacing: 2px;

}

nav button {

    background: transparent;

    border: 1px solid #203d34;

    padding: 12px 22px;

    cursor: pointer;

}

.page {

    display: none;

}

.page.active {

    display: block;

}

.hero {

    min-height: 80vh;

    padding: 80px 10%;

    display: flex;

    flex-direction: column;

    justify-content: center;

}

.tag {

    letter-spacing: 3px;

    font-size: 12px;

    margin-bottom: 25px;

    color: #829087;

}

h1 {

    font-size: clamp(55px, 9vw, 100px);

    font-weight: 500;

    line-height: 1;

    margin-bottom: 25px;

}

.subtitle {

    letter-spacing: 3px;

    margin-bottom: 35px;

}

p {

    margin-bottom: 12px;

}

.buttons {

    display: flex;

    flex-wrap: wrap;

    gap: 15px;

    margin-top: 25px;

}

button {

    cursor: pointer;

    padding: 15px 25px;

    font-size: 14px;

}

.primary {

    background: #203d34;

    color: white;

    border: none;

}

.secondary {

    background: transparent;

    color: #203d34;

    border: 1px solid #203d34;

}

.signin-container {

    min-height: 85vh;

    display: flex;

    justify-content: center;

    align-items: center;

    padding: 25px;

}

.signin-box {

    width: 100%;

    max-width: 420px;

    background: white;

    padding: 40px;

    border: 1px solid #e8e8e0;

}

.signin-box h1 {

    font-size: 42px;

    margin-bottom: 12px;

}

.signin-box .description {

    color: #89918b;

    margin-bottom: 30px;

}

label {

    display: block;

    font-size: 13px;

    margin: 18px 0 8px;

}

.signin-box input {

    width: 100%;

    padding: 14px;

    border: 1px solid #d8ded9;

    outline-color: #203d34;

    font-size: 15px;

}

.signin-box .primary {

    width: 100%;

    margin-top: 25px;

}

.extra {

    text-align: center;

    margin-top: 25px;

    font-size: 14px;

}

.extra a {

    color: #203d34;

    font-weight: bold;

    cursor: pointer;

}

#items {

    padding: 50px 10%;

}

#items h2 {

    font-size: 35px;

    margin-bottom: 20px;

}

#search {

    width: 100%;

    padding: 15px;

    margin-bottom: 20px;

}

.item {

    background: white;

    padding: 20px;

    margin: 12px 0;

}

.modal {

    display: none;

    position: fixed;

    inset: 0;

    background: #0008;

    justify-content: center;

    align-items: center;

    padding: 20px;

}

.modal-content {

    background: white;

    padding: 30px;

    width: 100%;

    max-width: 450px;

}

.modal-content input,

.modal-content textarea,

.modal-content select {

    width: 100%;

    padding: 12px;

    margin: 10px 0;

}

.modal-content button {

    width: 100%;

}

footer {

    padding: 30px 8%;

    color: #829087;

    font-size: 12px;

}

@media(max-width:600px) {

    .hero { padding: 40px 7%; }

    .signin-box { padding: 25px; }

}

</style>

</head>

<body>

<nav>

    <div class="logo">DPS · LOST & FOUND</div>

    <button onclick="showPage('signin')">Sign In</button>

</nav>

<!-- SIGN IN PAGE -->

<section id="signin" class="page active">

    <div class="signin-container">

        <div class="signin-box">

            <div class="tag">DPS INDIRAPURAM</div>

            <h1>Welcome<br>Back.</h1>

            <p class="description">

                Sign in to access your Lost & Found account.

            </p>

            <form id="loginForm">

                <label>Email Address</label>

                <input type="email" id="email"

                placeholder="Enter your email" required>

                <label>Password</label>

                <input type="password" id="password"

                placeholder="Enter your password" required>

                <label style="display:flex;gap:8px;align-items:center">

                    <input type="checkbox" id="showPassword"

                    style="width:auto">

                    Show password

                </label>

                <button class="primary" type="submit">

                    Sign In →

                </button>

            </form>

            <div class="extra">

                Don't have an account?

                <a onclick="showPage('signup')">Create Account</a>

                <br><br>

                <a onclick="showPage('home')">Continue as guest</a>

            </div>

        </div>

    </div>

</section>

<!-- CREATE ACCOUNT PAGE -->

<section id="signup" class="page">

    <div class="signin-container">

        <div class="signin-box">

            <div class="tag">DPS INDIRAPURAM</div>

            <h1>Create<br>Account.</h1>

            <form id="signupForm">

                <label>Full Name</label>

                <input id="newName" required placeholder="Your name">

                <label>Email Address</label>

                <input id="newEmail" type="email"

                required placeholder="Your email">

                <label>Password</label>

                <input id="newPassword" type="password"

                minlength="8" required placeholder="Minimum 8 characters">

                <button class="primary" type="submit">

                    Create Account →

                </button>

            </form>

            <div class="extra">

                Already have an account?

                <a onclick="showPage('signin')">Sign In</a>

            </div>

        </div>

    </div>

</section>

<!-- HOME PAGE -->

<section id="home" class="page">

    <div class="hero">

        <div class="tag">SAME CAMPUS · SAME FAMILY · OUR COMMUNITY</div>

        <h1>Lost &<br>Found</h1>

        <div class="subtitle">DPS INDIRAPURAM</div>

        <p>Lost something?</p>

        <p>Found something?</p>

        <p>Let's bring it back.</p>

        <div class="buttons">

            <button class="primary" onclick="openModal('Lost')">

                I Lost Something

            </button>

            <button class="secondary" onclick="openModal('Found')">

                I Found Something

            </button>

            <button class="secondary"

            onclick="document.getElementById('items').scrollIntoView()">

                Browse Items

            </button>

        </div>

    </div>

    <section id="items">

        <h2>Recently Reported</h2>

        <input id="search" placeholder="Search items..."

        oninput="renderItems()">

        <div id="itemList"></div>

    </section>

</section>

<!-- REPORT FORM -->

<div class="modal" id="modal">

    <div class="modal-content">

        <h2 id="modalTitle">Report Item</h2>

        <form id="reportForm">

            <input id="itemName" required placeholder="Item name">

            <input id="location" required placeholder="Where was it?">

            <input id="date" type="date" required>

            <textarea id="description"

            placeholder="Describe the item"></textarea>

            <button class="primary">Submit Report</button>

            <button type="button" class="secondary"

            onclick="closeModal()">Cancel</button>

        </form>

    </div>

</div>

<footer>DPS INDIRAPURAM · LOST & FOUND</footer>

<script>

function showPage(page) {

    document.querySelectorAll('.page').forEach(p =>

        p.classList.remove('active')

    );

    document.getElementById(page).classList.add('active');

    window.scrollTo(0,0);

}

let accounts = JSON.parse(localStorage.getItem("accounts") || "[]");

let items = JSON.parse(localStorage.getItem("items") || "[]");

let reportType = "Lost";

document.getElementById("showPassword").onchange = function() {

    document.getElementById("password").type =

        this.checked ? "text" : "password";

};

document.getElementById("signupForm").onsubmit = function(e) {

    e.preventDefault();

    let email = document.getElementById("newEmail").value;

    if(accounts.some(a => a.email === email)) {

        alert("Account already exists!");

        return;

    }

    accounts.push({

        name: document.getElementById("newName").value,

        email: email,

        password: document.getElementById("newPassword").value

    });

    localStorage.setItem("accounts", JSON.stringify(accounts));

    alert("Account created! Please sign in.");

    this.reset();

    showPage("signin");

};

document.getElementById("loginForm").onsubmit = function(e) {

    e.preventDefault();

    let email = document.getElementById("email").value;

    let password = document.getElementById("password").value;

    let account = accounts.find(a =>

        a.email === email && a.password === password

    );

    if(account) {

        alert("Welcome, " + account.name + "!");

        showPage("home");

    } else {

        alert("Account not found or incorrect password.");

    }

};

function openModal(type) {

    reportType = type;

    document.getElementById("modalTitle").textContent =

        "Report a " + type + " Item";

    document.getElementById("modal").style.display = "flex";

}

function closeModal() {

    document.getElementById("modal").style.display = "none";

}

document.getElementById("reportForm").onsubmit = function(e) {

    e.preventDefault();

    items.unshift({

        name: document.getElementById("itemName").value,

        type: reportType,

        location: document.getElementById("location").value,

        date: document.getElementById("date").value,

        description: document.getElementById("description").value

    });

    localStorage.setItem("items", JSON.stringify(items));

    this.reset();

    closeModal();

    renderItems();

    alert("Report submitted!");

};

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, c => ({

        "&":"&amp;", "<":"&lt;", ">":"&gt;",

        '"':"&quot;", "'":"&#39;"

    }[c]));

}

function renderItems() {

    let query = document.getElementById("search").value.toLowerCase();

    let filtered = items.filter(i =>

        i.name.toLowerCase().includes(query) ||

        i.location.toLowerCase().includes(query)

    );

    document.getElementById("itemList").innerHTML =

        filtered.length ? filtered.map(i => `

            <div class="item">

                <h3>${escapeHTML(i.name)}</h3>

                <p>${escapeHTML(i.type)} · ${escapeHTML(i.date)}</p>

                <p>Location: ${escapeHTML(i.location)}</p>

                <p>${escapeHTML(i.description)}</p>

            </div>

        `).join("") : "<p>No items found.</p>";

}

renderItems();

</script>

</body>

</html>