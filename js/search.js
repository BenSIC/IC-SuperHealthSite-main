const searchInput = document.querySelector(".link-search");
//checks if serchInput is not null
if (searchInput) {
    const searchStatus = document.getElementById("search-status");
    const links = Array.from(document.querySelectorAll(".button-group .button1"));
//adds the event listener for inputing search
    searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLocaleLowerCase();
        let visibleCount = 0;
        //loop to check links depending on search querry
        links.forEach((link) => {
            const matches = link.textContent.toLocaleLowerCase().includes(query);
            link.hidden = !matches;

            if (matches) {
                visibleCount += 1;
            }
        });
        //updates the search status depending on the number of links found
        searchStatus.textContent = visibleCount === 0
            ? "No links found. Try a different search."
            : `Showing ${visibleCount} of ${links.length} links.`;
    });
}
