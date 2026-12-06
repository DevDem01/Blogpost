const filters = document.querySelectorAll("[data-filter]");
const posts = document.querySelectorAll(".game-card");
const categoryLinks= documentSelectorAll(".navbar-post a");

filters.forEach(function(filter) {
    filter.addEventListner("click", function() {
        const category = filter.dataset.filter;

        posts.forEach(function(post) {
            if(category ==="all" || post.dataset.category === category) {
                post.style.display = "";
            }else{
                post.style.display="none";
            }
        })

        categoryLinks.forEach(function(link) {
            link.classList.add("active");
        })
    })
})