// Shared post records used by both the homepage and article page.
window.posts = [
    {
        // Keep IDs stable because links use them to select an article.
        id: "gta-vi-preparation",
        // Short metadata is shown on cards and at the top of the article.
        title: "Are you ready for the release of GTA VI?",
        game: "Grand Theft Auto VI",
        category: "Preview",
        summary: "A look at what to expect from the next Grand Theft Auto release.",
        // The image path and alt text are used wherever this post is displayed.
        coverImage: {
            src: "../Homepage/Jason_Lucia_Lock_And_Load_landscape.jpg",
            alt: "Jason and Lucia in Grand Theft Auto VI"
        },
        // Each body section has a heading and one or more paragraphs.
        body: [
            {
                heading: "Looking ahead",
                paragraphs: [
                    "Grand Theft Auto VI is the next entry in the series, bringing players back to the world of Vice City.",
                    "This preview gathers the key things fans can look forward to as they prepare for the game."
                ]
            },
            {
                heading: "Final thoughts",
                paragraphs: [
                    "There is plenty to anticipate. We will update this post as more information becomes available."
                ]
            }
        ]
    },
    {
        // This ID is also the default article when no ID is in the page URL.
        id: "gta-v-los-santos",
        title: "Why Los Santos Feels Alive",
        game: "Grand Theft Auto V",
        category: "Review",
        summary: "A look at the world that makes Grand Theft Auto V memorable.",
        coverImage: {
            src: "../Article/GTA%20V%20picture.jpeg",
            alt: "Grand Theft Auto V Los Santos"
        },
        body: [
            {
                heading: "Opening Paragraph",
                paragraphs: [
                    "Grand Theft Auto V brings Los Santos to life through its detailed world, characters, and realistic environment."
                ]
            },
            {
                heading: "Main Section",
                paragraphs: [
                    "From busy streets to changing weather, Los Santos feels like a living city.",
                    "The game's small details make exploring the world an exciting experience."
                ]
            },
            {
                heading: "Final Thoughts",
                paragraphs: [
                    "Los Santos remains one of the most memorable open worlds in gaming because there is always something new to discover."
                ]
            }
        ]
    }
];
