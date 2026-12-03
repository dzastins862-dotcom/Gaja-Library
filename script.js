
const SUPABASE_URL = "https://qhfwxsizigcqltgahsaw.supabase.co";
const SUPABASE_KEY = "sb_publishable_XzRtN-NP2UpR7RUZC4yGFA_1YQ_ludo";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ADMIN_USER_ID = "5daebb75-1636-4062-a51e-aaf154bc1c64";

// HTML ELEMENTI
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const loginMessage = document.getElementById("loginMessage");

const registerForm = document.getElementById("registerForm");
const registerName = document.getElementById("registerName");
const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");
const registerMessage = document.getElementById("registerMessage");

const adminPanel = document.getElementById("adminPanel");
const addBookSection = document.getElementById("addBookSection");
const addUserSection = document.getElementById("addUserSection");
const usersSection = document.getElementById("usersSection");
const librarySection = document.getElementById("librarySection");
const logoutButton = document.getElementById("logoutButton");

const bookList = document.getElementById("bookList");
const bookCount = document.getElementById("bookCount");
const bookForm = document.getElementById("bookForm");
const search = document.getElementById("search");

const userForm = document.getElementById("userForm");
const userList = document.getElementById("userList");
const userCount = document.getElementById("userCount");

// PĀRBAUDĪT PIESLĒGŠANOS UN ADMINISTRATORU
async function checkAdmin() {
    const { data: { session }, error } =
        await db.auth.getSession();

    if (error) {
        console.error(error);
        return false;
    }

    const isLoggedIn = !!session;
    const isAdmin = session?.user?.id === ADMIN_USER_ID;

    loginSection.style.display = isLoggedIn ? "none" : "block";
    adminPanel.style.display = isLoggedIn ? "block" : "none";

    // Mainīt paneļa tekstu atkarībā no lietotāja
    const panelTitle = adminPanel.querySelector("h2");
    const panelText = adminPanel.querySelector("p");

    if (isAdmin) {
        panelTitle.textContent = "Administratora panelis";
        panelText.textContent = "Tu esi pieslēdzies kā administrators.";
    } else if (isLoggedIn) {
        panelTitle.textContent = "Lietotāja panelis";
        panelText.textContent = "Tu esi pieslēdzies! Tagad vari lasīt grāmatas.";
    }

    addBookSection.style.display = isAdmin ? "block" : "none";
    addUserSection.style.display = isAdmin ? "block" : "none";

    if (usersSection) {
        usersSection.style.display = isAdmin ? "block" : "none";
    }

    // RĀDĪT GRĀMATAS TIKAI PIESLĒGTIEM LIETOTĀJIEM
    if (librarySection) {
        librarySection.style.display = isLoggedIn ? "block" : "none";
    }

    return isAdmin;
}

// REĢISTRĒT JAUNU LIETOTĀJU
registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = registerName.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    if (!name || !email || password.length < 6) {
        registerMessage.textContent =
            "Ievadi vārdu, e-pastu un vismaz 6 simbolu paroli.";
        return;
    }

    registerMessage.textContent = "Notiek reģistrācija...";

    const { data, error } = await db.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                name: name
            }
        }
    });

    if (error) {
        registerMessage.textContent = "Kļūda: " + error.message;
        return;
    }

    registerForm.reset();

    if (data.session) {
        registerMessage.textContent = "Reģistrācija veiksmīga! Tu esi pieslēdzies.";

        await checkAdmin();
        await displayBooks();
        await displayUsers();
    } else {
        registerMessage.textContent =
            "Reģistrācija izdevās! Pārbaudi savu e-pastu un apstiprini kontu, ja tas tiek prasīts.";
    }
});

// PIESLĒGTIES
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    loginMessage.textContent = "Notiek pieslēgšanās...";

    const { error } = await db.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        loginMessage.textContent = "Kļūda: " + error.message;
        return;
    }

    loginMessage.textContent = "";
    loginForm.reset();

    await checkAdmin();
    await displayBooks();
    await displayUsers();
});

// IZRAKSTĪTIES
logoutButton.addEventListener("click", async function() {
    const { error } = await db.auth.signOut();

    if (error) {
        alert("Neizdevās iziet: " + error.message);
        return;
    }

    await checkAdmin();
    await displayBooks();
    await displayUsers();
});

// PĀRBAUDĪT SESIJU
db.auth.onAuthStateChange(function() {
    setTimeout(async function() {
        await checkAdmin();
        await displayBooks();
        await displayUsers();
    }, 0);
});

// PARĀDĪT GRĀMATAS
async function displayBooks() {
    const { data: { session } } = await db.auth.getSession();
    const isLoggedIn = !!session;
    const isAdmin = session?.user?.id === ADMIN_USER_ID;

    const { data: books, error } = await db
        .from("books")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Neizdevās ielādēt grāmatas:", error);
        alert("Neizdevās ielādēt grāmatas: " + error.message);
        return;
    }

    bookList.innerHTML = "";
    bookCount.textContent = books.length;

    books.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card";

        const cover = document.createElement("img");
        cover.src = book.cover_url || "https://placehold.co/300x400?text=Book";
        cover.alt = "Grāmatas vāks: " + book.title;

        cover.onerror = function() {
            cover.onerror = null;
            cover.src = "https://placehold.co/300x400?text=No+Cover";
        };

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "Autors: " + book.author;

        const genre = document.createElement("p");
        genre.textContent = "Žanrs: " + (book.genre || "Nav norādīts");

        const isbn = document.createElement("p");
        isbn.textContent = "ISBN: " + (book.isbn || "Nav norādīts");

        const readButton = document.createElement("button");

        if (isLoggedIn) {
            readButton.textContent = "Lasīt grāmatu";
            readButton.addEventListener("click", function() {
                openBook(book);
            });
        } else {
            readButton.textContent = "Pieslēdzies, lai lasītu";
            readButton.disabled = true;
        }

        const descriptionButton = document.createElement("button");
        descriptionButton.textContent = "Lasīt aprakstu";

        const description = document.createElement("p");
        description.textContent =
            book.description || "Apraksts nav pievienots.";
        description.style.display = "none";

        descriptionButton.addEventListener("click", function() {
            if (description.style.display === "none") {
                description.style.display = "block";
                descriptionButton.textContent = "Aizvērt aprakstu";
            } else {
                description.style.display = "none";
                descriptionButton.textContent = "Lasīt aprakstu";
            }
        });

        card.appendChild(cover);
        card.appendChild(title);
        card.appendChild(author);
        card.appendChild(genre);
        card.appendChild(isbn);
        card.appendChild(readButton);
        card.appendChild(descriptionButton);
        card.appendChild(description);

        if (isAdmin) {
            const editButton = document.createElement("button");
            editButton.textContent = "Rediģēt";
            editButton.addEventListener("click", function() {
                editBook(book);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Dzēst";
            deleteButton.className = "delete-button";
            deleteButton.addEventListener("click", function() {
                deleteBook(book.id);
            });

            card.appendChild(editButton);
            card.appendChild(deleteButton);
        }

        bookList.appendChild(card);
    });

    searchBooks();
}

// ATVĒRT GRĀMATU
async function openBook(book) {
    const { data: { session } } = await db.auth.getSession();

    if (!session) {
        alert("Lai lasītu grāmatas, vispirms pieslēdzies!");
        return;
    }

    const reader = document.createElement("div");
    reader.className = "reader-overlay";

    const readerWindow = document.createElement("div");
    readerWindow.className = "reader-window";

    const closeButton = document.createElement("button");
    closeButton.textContent = "Aizvērt";
    closeButton.className = "delete-button";
    closeButton.addEventListener("click", function() {
        reader.remove();
    });

    const bookTitle = document.createElement("h2");
    bookTitle.textContent = book.title;

    const bookAuthor = document.createElement("p");
    bookAuthor.textContent = "Autors: " + book.author;

    const bookContent = document.createElement("div");
    bookContent.className = "reader-content";
    bookContent.textContent =
        book.content || "Šai grāmatai vēl nav pievienots pilns teksts.";

    readerWindow.appendChild(closeButton);
    readerWindow.appendChild(bookTitle);
    readerWindow.appendChild(bookAuthor);
    readerWindow.appendChild(bookContent);

    reader.appendChild(readerWindow);
    document.body.appendChild(reader);
}

// PIEVIENOT GRĀMATU
bookForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!await checkAdmin()) {
        alert("Tev nav administratora tiesību!");
        return;
    }

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const isbn = document.getElementById("isbn").value.trim();
    const coverUrl = document.getElementById("coverUrl").value.trim();
    const description = document.getElementById("description").value.trim();
    const content = document.getElementById("content").value.trim();

    if (!title || !author) {
        alert("Ievadi grāmatas nosaukumu un autoru!");
        return;
    }

    const { error } = await db.from("books").insert([{
        title,
        author,
        isbn,
        cover_url: coverUrl || null,
        description: description || null,
        content: content || null
    }]);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        alert("Grāmata pievienota!");
        bookForm.reset();
        await displayBooks();
    }
});

// DZĒST GRĀMATU
async function deleteBook(id) {
    if (!await checkAdmin()) {
        alert("Tev nav administratora tiesību!");
        return;
    }

    if (!confirm("Vai tiešām vēlies dzēst šo grāmatu?")) return;

    const { error } = await db
        .from("books")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        await displayBooks();
    }
}

// REDIĢĒT GRĀMATU
async function editBook(book) {
    if (!await checkAdmin()) {
        alert("Tev nav administratora tiesību!");
        return;
    }

    const newTitle = prompt("Jaunais nosaukums:", book.title);
    if (newTitle === null || newTitle.trim() === "") return;

    const newAuthor = prompt("Jaunais autors:", book.author);
    if (newAuthor === null || newAuthor.trim() === "") return;

    const newIsbn = prompt("Jaunais ISBN:", book.isbn || "");
    if (newIsbn === null) return;

    const newCoverUrl = prompt("Jaunā vāka attēla adrese:", book.cover_url || "");
    if (newCoverUrl === null) return;

    const newDescription = prompt("Jaunais apraksts:", book.description || "");
    if (newDescription === null) return;

    const newContent = prompt("Pilnais grāmatas teksts:", book.content || "");
    if (newContent === null) return;

    const { error } = await db.from("books").update({
        title: newTitle.trim(),
        author: newAuthor.trim(),
        isbn: newIsbn.trim(),
        cover_url: newCoverUrl.trim() || null,
        description: newDescription.trim() || null,
        content: newContent.trim() || null
    }).eq("id", book.id);

    if (error) {
        alert("Kļūda: " + error.message);
    } else {
        alert("Grāmata rediģēta!");
        await displayBooks();
    }
}

// MEKLĒT GRĀMATAS
function searchBooks() {
    const searchText = search.value.trim().toLowerCase();
    let foundBooks = 0;

    for (const book of bookList.children) {
        const bookText = book.textContent.toLowerCase();

        if (bookText.includes(searchText)) {
            book.style.display = "block";
            foundBooks++;
        } else {
            book.style.display = "none";
        }
    }

    const noResults = document.getElementById("noResults");

    if (noResults) {
        noResults.style.display =
            foundBooks === 0 ? "block" : "none";
    }
}

search.addEventListener("input", searchBooks);

// PIEVIENOT LIETOTĀJU (ADMINISTRATORAM)
userForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!await checkAdmin()) {
        alert("Tev nav administratora tiesību!");
        return;
    }

    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();

    if (!name || !email) {
        alert("Ievadi vārdu un e-pastu!");
        return;
    }

    const { error } = await db
        .from("users")
        .insert([{ name, email }]);

    if (error) {
        if (error.code === "23505") {
            alert("Šāds e-pasts jau ir reģistrēts!");
        } else {
            alert("Kļūda: " + error.message);
        }
        return;
    }

    alert("Lietotājs pievienots!");
    userForm.reset();
    await displayUsers();
});

// PARĀDĪT LIETOTĀJUS
async function displayUsers() {
    const isAdmin = await checkAdmin();

    if (!isAdmin) {
        userList.innerHTML = "";
        userCount.textContent = "0";
        return;
    }

    const { data: users, error } = await db
        .from("users")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Neizdevās ielādēt lietotājus:", error);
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

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Dzēst lietotāju";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            deleteUser(user.id, user.name);
        });

        div.appendChild(deleteButton);
        userList.appendChild(div);
    });
}

// DZĒST LIETOTĀJU
async function deleteUser(id, name) {
    if (!await checkAdmin()) {
        alert("Tev nav administratora tiesību!");
        return;
    }

    if (!confirm("Vai tiešām vēlies dzēst lietotāju " + name + "?")) {
        return;
    }

    const { error } = await db
        .from("users")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Neizdevās dzēst lietotāju: " + error.message);
        return;
    }

    alert("Lietotājs veiksmīgi izdzēsts!");
    await displayUsers();
}

// IELĀDĒT DATUS
async function startApp() {
    await checkAdmin();
    await displayBooks();
    await displayUsers();
}

// SĀKT BIBLIOTĒKU
startApp();
