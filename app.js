// Red particles
const snowContainer = document.querySelector('.snow');
const snowflakeCount = 60;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (snowContainer && !reduceMotion) {
    for (let i = 0; i < snowflakeCount; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');

        // Random size: 4px to 10px
        const size = Math.random() * 6 + 4;
        snowflake.style.width = `${size}px`;
        snowflake.style.height = `${size}px`;

        // Random horizontal position
        snowflake.style.left = `${Math.random() * 100}%`;

        // Start at different points in the animation
        const duration = Math.random() * 10 + 8;
        snowflake.style.animationDuration = `${duration}s`;
        snowflake.style.animationDelay = `-${Math.random() * duration}s`;

        snowContainer.appendChild(snowflake);
    }
}


// Game helpers

const GITHUB_REPO = 'sabirhusseinbalal/sabirhusseinbalal.github.io';

function formatLabel(value) {
    return value
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase());
}


// Convert numbers into 1st, 2nd, 3rd, 4th, etc.
function ordinalLabel(value) {
    const number = Number(value);

    if (!Number.isSafeInteger(number) || number < 1) {
        return '';
    }

    const lastTwo = number % 100;

    if (lastTwo >= 11 && lastTwo <= 13) {
        return `${number}th`;
    }

    const suffix = {
        1: 'st',
        2: 'nd',
        3: 'rd'
    }[number % 10] || 'th';

    return `${number}${suffix}`;
}


// Create device, control and game-tag groups

function addMetaGroup(container, label, values, type) {
    if (!Array.isArray(values) || values.length === 0) {
        return;
    }

    const group = document.createElement('div');
    group.className = 'game-meta-group';

    const heading = document.createElement('span');
    heading.className = 'game-meta-label';
    heading.textContent = label;

    group.appendChild(heading);

    values.forEach(value => {
        if (typeof value !== 'string' || !value.trim()) {
            return;
        }

        const chip = document.createElement('span');
        chip.className = `game-chip ${type}`;
        chip.textContent = formatLabel(value.trim());

        group.appendChild(chip);
    });

    if (group.children.length > 1) {
        container.appendChild(group);
    }
}


// Load GitHub likes

async function loadLikeCount(issueNumber, countElement) {
    const apiURL =
        `https://api.github.com/repos/${GITHUB_REPO}/issues/${issueNumber}`;

    try {
        const response = await fetch(apiURL, {
            headers: {
                Accept: 'application/vnd.github+json'
            }
        });

        if (!response.ok) {
            throw new Error('Could not load game reactions.');
        }

        const issue = await response.json();

        const likes = Number(issue.reactions?.['+1']) || 0;

        countElement.textContent =
            `${likes} ${likes === 1 ? 'like' : 'likes'}`;

    } catch (error) {
        // Keep the like link working even if the count cannot load.
        countElement.textContent = 'Like on GitHub';
        console.error(error);
    }
}


// Create game cards

function createGameCard(game) {
    const card = document.createElement('div');
    card.className = 'game';

    // Show the contributor number only on their first game.
    let isFirstGame = game.isFirstGame === true;
    let contributorNumber = Number(game.contributorNumber);

    // Support the old JSON while the collection is being regenerated.
    if (
        game.isFirstGame === undefined &&
        game.firstContributor === true
    ) {
        isFirstGame = true;
        contributorNumber = 1;
    }

    if (
        isFirstGame &&
        Number.isSafeInteger(contributorNumber) &&
        contributorNumber > 0
    ) {
        // Preserve the original special styling for the first contributor.
        if (contributorNumber === 1) {
            card.classList.add('first-contributor-game');
        }

        const badge = document.createElement('span');
        badge.className = 'game-badge';
        badge.textContent =
            `${ordinalLabel(contributorNumber)} contributor`;

        card.appendChild(badge);
    }

    // Game information

    const info = document.createElement('div');
    info.className = 'game-info';

    const title = document.createElement('h3');
    title.textContent = game.name || 'Untitled Game';

    const author = document.createElement('p');
    author.className = 'game-author';
    author.append('by ');

    const authorLink = document.createElement('a');

    authorLink.href =
        `https://github.com/${encodeURIComponent(game.author || '')}`;

    authorLink.target = '_blank';
    authorLink.rel = 'noopener noreferrer';
    authorLink.textContent = game.author || 'Unknown';

    author.appendChild(authorLink);
    info.append(title, author);


    // Game description

    if (typeof game.description === 'string' && game.description.trim()) {
        const description = document.createElement('p');
        description.className = 'game-description';
        description.textContent = game.description;

        info.appendChild(description);
    }


    // Game metadata

    const meta = document.createElement('div');
    meta.className = 'game-meta';

    addMetaGroup(meta, 'Devices', game.platforms, 'platform');
    addMetaGroup(meta, 'Controls', game.controls, 'control');
    addMetaGroup(meta, 'Tags', game.tags, 'tag');

    if (meta.children.length > 0) {
        info.appendChild(meta);
    }


    // Game actions

    const actions = document.createElement('div');
    actions.className = 'game-actions';

    const playLink = document.createElement('a');
    playLink.className = 'play-link';
    playLink.href = game.url;
    playLink.target = '_blank';
    playLink.rel = 'noopener noreferrer';
    playLink.textContent = 'Play';

    actions.appendChild(playLink);


    // Individual GitHub likes (only when an issue is connected)

    const issueNumber = Number(game.likesIssue);

    if (Number.isSafeInteger(issueNumber) && issueNumber > 0) {
        const issueURL =
            `https://github.com/${GITHUB_REPO}/issues/${issueNumber}`;

        const likeLink = document.createElement('a');
        likeLink.className = 'like-link';
        likeLink.href = issueURL;
        likeLink.target = '_blank';
        likeLink.rel = 'noopener noreferrer';
        likeLink.textContent = '👍 Like';

        const count = document.createElement('span');
        count.className = 'like-count';
        count.textContent = 'Loading...';

        actions.append(likeLink, count);

        loadLikeCount(issueNumber, count);
    }

    card.append(info, actions);

    return card;
}


// Load games from data/games.json

async function loadGames() {
    const gameList = document.getElementById('game-list');
    const contributorList = document.getElementById('contributor-list');

    try {
        const response = await fetch('data/games.json');

        if (!response.ok) {
            throw new Error('Could not load games.json');
        }

        const data = await response.json();

        const games = Array.isArray(data.games) ? data.games : [];

        const contributors =
            Array.isArray(data.contributors) ? data.contributors : [];


        // Update community statistics

        document.getElementById('total-games').textContent =
            Number(data.totalGames) || games.length;

        document.getElementById('total-contributors').textContent =
            Number(data.totalContributors) || contributors.length;


        // Display games

        if (games.length > 0) {
            gameList.textContent = '';

            games.forEach(game => {
                gameList.appendChild(createGameCard(game));
            });
        }


        // Display contributors

        if (contributors.length > 0) {
            contributorList.textContent = '';

            contributors.forEach(person => {
                const card = document.createElement('div');
                card.className = 'contributor';


                // GitHub profile picture

                const avatar = document.createElement('img');

                avatar.src =
                    'https://github.com/' +
                    encodeURIComponent(person.username) +
                    '.png?size=112';

                avatar.alt = person.username + ' profile picture';
                avatar.width = 56;
                avatar.height = 56;
                avatar.loading = 'lazy';

                // Hide the image if GitHub doesn't provide it.
                avatar.addEventListener('error', () => {
                    avatar.hidden = true;
                });


                // Contributor information

                const info = document.createElement('div');

                const name = document.createElement('h3');
                name.textContent = person.username;

                // Display permanent contributor rank.
                const rankLabel = ordinalLabel(person.number);

                if (rankLabel) {
                    const rank = document.createElement('p');
                    rank.className = 'contributor-rank';
                    rank.textContent = `${rankLabel} contributor`;

                    info.appendChild(rank);
                }

                const link = document.createElement('a');
                link.href = person.profile;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = 'View profile';

                info.prepend(name);
                info.appendChild(link);

                card.append(avatar, info);

                contributorList.appendChild(card);
            });
        }

    } catch (error) {
        console.error(error);

        // The existing "getting ready" messages remain visible.
    }
}

loadGames();
