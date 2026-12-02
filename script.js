
const SUPABASE_URL = "https://qhfwxsizigcqltgahsaw.supabase.co";
const SUPABASE_KEY = "sb_publishable_XzRtN-NP2UpR7RUZC4yGFA_1YQ_ludo";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// HTML elementi
const bookList = document.getElementById("bookList");
const bookCount = document.getElementById("bookCount");
const bookForm = document.getElementById("bookForm");
const search = document.getElementById("search");

const userForm = document.getElementById("userForm");
const userList = document.getElementById("userList");
const userCount = document.getElementById("userCount");

// PARĀDĪT GRĀMATAS
async function displayBooks() {
    const { data: books, error } = await db
        .from("books")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.log("Database error:", error.message);
        alert("Neizdevās ielādēt grāmatas: " + error.message);
        return;
    }

    bookList.innerHTML = "";
    bookCount.textContent = books.length;

    books.forEach(function(book) {
        const div = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "Autors: " + book.author;

        const isbn = document.createElement("p");
        isbn.textContent = "ISBN: " + (book.isbn || "Nav norādīts");

        // REDIĢĒT
        const editButton = document.createElement("button");
        editButton.textContent = "Rediģēt";

        editButton.addEventListener("click", function() {
            editBook(book.id, book.title, book.author, book.isbn);
        });

        // DZĒST
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Dzēst";

        deleteButton.addEventListener("click", function() {
            deleteBook(book.id);
        });

        div.appendChild(title);
        div.appendChild(author);
        div.appendChild(isbn);
        div.appendChild(editButton);
        div.appendChild(deleteButton);

        bookList.appendChild(div);
    });

    searchBooks();
}

// PIEVIENOT GRĀMATU
bookForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const isbn = document.getElementById("isbn").value.trim();

    if (title === "" || author === "") {
        alert("Ievadi grāmatas nosaukumu un autoru!");
        return;
    }

    const { error } = await db
        .from("books")
        .insert([{ title: title, author: author, isbn: isbn }]);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        alert("Grāmata pievienota!");
        bookForm.reset();
        displayBooks();
    }
});

// DZĒST GRĀMATU
async function deleteBook(id) {
    const { error } = await db
        .from("books")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        displayBooks();
    }
}

// REDIĢĒT GRĀMATU
async function editBook(id, oldTitle, oldAuthor, oldIsbn) {
    const newTitle = prompt("Jaunais nosaukums:", oldTitle);

    if (newTitle === null || newTitle.trim() === "") return;

    const newAuthor = prompt("Jaunais autors:", oldAuthor);

    if (newAuthor === null || newAuthor.trim() === "") return;

    const newIsbn = prompt("Jaunais ISBN:", oldIsbn || "");

    if (newIsbn === null) return;

    const { error } = await db
        .from("books")
        .update({
            title: newTitle.trim(),
            author: newAuthor.trim(),
            isbn: newIsbn.trim()
        })
        .eq("id", id);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        alert("Grāmata rediģēta!");
        displayBooks();
    }
}

// MEKLĒT GRĀMATAS
function searchBooks() {
    const searchText = search.value.toLowerCase();

    for (let book of bookList.children) {
        book.style.display = book.textContent.toLowerCase().includes(searchText)
            ? "block"
            : "none";
    }
}

search.addEventListener("input", searchBooks);

// PIEVIENOT LIETOTĀJU
userForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();

    if (name === "" || email === "") {
        alert("Ievadi vārdu un e-pastu!");
        return;
    }

    const { error } = await db
        .from("users")
        .insert([{ name: name, email: email }]);

    if (error) {
        if (error.code === "23505") {
            alert("Šāds e-pasts jau ir reģistrēts!");
        } else {
            alert("Kļūda: " + error.message);
        }

        console.log(error);
        return;
    }

    alert("Lietotājs pievienots!");
    userForm.reset();
    displayUsers();
});

// PARĀDĪT LIETOTĀJUS
async function displayUsers() {
    const { data: users, error } = await db
        .from("users")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.log("User error:", error.message);
        alert("Neizdevās ielādēt lietotājus: " + error.message);
        return;
    }

    userList.innerHTML = "";
    userCount.textContent = users.length;

    users.forEach(function(user) {
        const div = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = user.name;

        const email = document.createElement("p");
        email.textContent = "E-pasts: " + user.email;

        div.appendChild(name);
        div.appendChild(email);

        userList.appendChild(div);
    });
}

// IELĀDĒT DATUS
displayBooks();
displayUsers();

