console.log('RhythmBox JS Loaded');
let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Add your downloaded .mp3 filenames inside the matching folder arrays below:
const catalogSongs = {
    "ncs": ["Sleepy Rain.mp3"],
    "Chill_(mood)": ["Evening Chill.mp3", "Laziness Beat.mp3"],
    "Dark_(mood)": ["Midnight Shadow.mp3"],
    "Angry_(mood)": ["High Voltage.mp3"],
    "Bright_(mood)": ["Sunny Morning.mp3"],
    "Funky_(mood)": ["Fashion Mood.mp3"],
    "Love_(mood)": ["See Ocean.mp3"],
    "Uplifting_(mood)": ["Covering Random.mp3"]
};


function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function getSongs(folderKey) {
    currFolder = `songs/${folderKey}`;
    songs = catalogSongs[folderKey] || [];

    let songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    if (songs.length === 0) {
        songUL.innerHTML = `<li style="justify-content: center; opacity: 0.7;">No tracks added to this playlist yet</li>`;
        return songs;
    }

    for (const song of songs) {
        songUL.innerHTML += `<li>
            <img class="invert" width="34" src="img/music.svg" alt="">
            <div class="info">
                <div>${song.replaceAll("%20", " ")}</div>
                <div>RhythmBox</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>
        </li>`;
    }

    Array.from(document.querySelectorAll(".songList li")).forEach(e => {
        e.addEventListener("click", () => {
            const titleEl = e.querySelector(".info");
            if (titleEl) {
                playMusic(titleEl.firstElementChild.innerHTML.trim());
            }
        });
    });

    return songs;
}

const playMusic = (track, pause = false) => {
    if (!track) {
        document.querySelector(".songinfo").innerHTML = "Select a playlist";
        document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
        return;
    }
    currentSong.src = `${currFolder}/${track}`;
    if (!pause) {
        currentSong.play();
        play.src = "img/pause.svg";
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
};

async function displayAlbums() {
    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const folderKey of Object.keys(catalogSongs)) {
        try {
            let res = await fetch(`songs/${folderKey}/info.json`);
            let info = await res.json();
            cardContainer.innerHTML += `
            <div data-folder="${folderKey}" class="card">
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                        <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5" stroke-linejoin="round" />
                    </svg>
                </div>
                <img src="songs/${folderKey}/cover.jpg" alt="">
                <h2>${info.title}</h2>
                <p>${info.description}</p>
            </div>`;
        } catch (err) {
            console.warn(`Could not load info.json for ${folderKey}`, err);
        }
    }

    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", item => {
            const folderKey = item.currentTarget.dataset.folder;
            songs = getSongs(folderKey);
            if (songs.length > 0) {
                playMusic(songs[0]);
            } else {
                playMusic(null);
            }
        });
    });
}

async function main() {
    getSongs("ncs");
    playMusic(songs[0], true);

    await displayAlbums();

    play.addEventListener("click", () => {
        if (!currentSong.src) return;
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg";
        } else {
            currentSong.pause();
            play.src = "img/play.svg";
        }
    });

    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
        if (currentSong.duration) {
            document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
        }
    });

    document.querySelector(".seekbar").addEventListener("click", e => {
        if (!currentSong.duration) return;
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    previous.addEventListener("click", () => {
        if (songs.length === 0) return;
        currentSong.pause();
        let index = songs.indexOf(decodeURI(currentSong.src.split("/").slice(-1)[0]));
        if ((index - 1) >= 0) playMusic(songs[index - 1]);
    });

    next.addEventListener("click", () => {
        if (songs.length === 0) return;
        currentSong.pause();
        let index = songs.indexOf(decodeURI(currentSong.src.split("/").slice(-1)[0]));
        if ((index + 1) < songs.length) playMusic(songs[index + 1]);
    });

    document.querySelector(".range input").addEventListener("change", (e) => {
        currentSong.volume = parseInt(e.target.value) / 100;
        if (currentSong.volume > 0) {
            document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("mute.svg", "volume.svg");
        }
    });

    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg");
            currentSong.volume = 0;
            document.querySelector(".range input").value = 0;
        } else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg");
            currentSong.volume = 0.10;
            document.querySelector(".range input").value = 10;
        }
    });
}

// Live Search Filter (Filters playlists & tracks in real time)
const searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        document.querySelectorAll(".card").forEach(card => {
            const title = card.querySelector("h2").innerText.toLowerCase();
            const desc = card.querySelector("p").innerText.toLowerCase();
            const folder = card.dataset.folder;
            const folderTracks = (catalogSongs[folder] || []).join(" ").toLowerCase();

            if (title.includes(query) || desc.includes(query) || folderTracks.includes(query)) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    });
}

// Reset Search on Home Click
const homeBtn = document.getElementById("homeBtn");
if (homeBtn && searchInput) {
    homeBtn.addEventListener("click", () => {
        searchInput.value = "";
        document.querySelectorAll(".card").forEach(card => card.style.display = "block");
    });
}

// Playback Speed Toggle (1x -> 1.25x -> 1.5x -> 1x)
const speedBtn = document.getElementById("speedBtn");
const speeds = [1, 1.25, 1.5];
let speedIdx = 0;
if (speedBtn) {
    speedBtn.addEventListener("click", () => {
        speedIdx = (speedIdx + 1) % speeds.length;
        currentSong.playbackRate = speeds[speedIdx];
        speedBtn.innerText = `${speeds[speedIdx]}x`;
    });
}

main();
