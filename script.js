
// MEKLĒT GRĀMATAS
function searchBooks() {
    const searchText = search.value.trim().toLowerCase();
    let foundBooks = 0;

    for (let book of bookList.children) {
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
