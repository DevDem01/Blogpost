
const dealsList = document.querySelector("#deals-list");
const dealsStatus = document.querySelector("#deals-status");
const dealsUpdated = document.querySelector("#deals-updated");

// Fetch current Steam deals from CheapShark
async function loadGamingDeals() {
    dealsStatus.textContent = "Loading gaming deals...";

    try {
        const response = await fetch(
            "https://www.cheapshark.com/api/1.0/deals?storeID=1&pageSize=3"
        );

        if (!response.ok) {
            throw new Error("Unable to load gaming deals");
        }

        const deals = await response.json();
        dealsList.replaceChildren();
        dealsUpdated.textContent = new Date().toLocaleString();

        // Handle empty results
        if (deals.length === 0) {
            dealsStatus.textContent = "No gaming deals available.";
            return;
        }

        dealsStatus.textContent = "";

        // Create a card for each gaming deal
        deals.forEach((deal) => {
            const card = document.createElement("div");
            card.className = "deal-card";

            const image = document.createElement("img");
            image.src = deal.thumb;
            image.alt = deal.title;

            const title = document.createElement("h4");
            title.textContent = deal.title;

            const price = document.createElement("p");
            price.textContent = `Sale price: $${deal.salePrice}`;

            const original = document.createElement("p");
            original.textContent = `Original price: $${deal.normalPrice}`;

            const savings = document.createElement("p");
            savings.className = "deal-savings";
            savings.textContent = `${Math.round(Number(deal.savings))}% off`;

            const link = document.createElement("a");
            link.href = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(deal.dealID)}`;
            link.textContent = "View Deal";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            card.append(image, title, price, original, savings, link);
            dealsList.appendChild(card);
        });

    } catch (error) {
        dealsList.replaceChildren();
        dealsStatus.textContent = "Unable to load gaming deals. Please try again later.";
        console.error(error);
    }
}

loadGamingDeals();
