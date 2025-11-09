// Base URL of the Pokémon API
const API_URL = "https://pokeapi.co/api/v2/pokemon/";

// Variables to store the player and bot Pokémon data
let player, bot;

// Function to fetch Pokémon data from the API
async function getPokemonData(name) {
  // Fetch Pokémon data by name (case-insensitive)
  const res = await fetch(API_URL + name.toLowerCase());

  // Throw an error if Pokémon is not found
  if (!res.ok) throw new Error("Pokémon not found");

  // Parse the JSON response
  const data = await res.json();

  // Take the first 5 moves of the Pokémon
  const moves = data.moves.slice(0, 5);

  // Array to store detailed move information
  const detailedMoves = [];

  // Loop through each move and fetch its detailed info
  for (const move of moves) {
    const moveRes = await fetch(move.move.url); // Fetch move details
    const moveData = await moveRes.json();      // Parse move JSON
    detailedMoves.push({
      name: moveData.name,                      // Move name
      power: moveData.power || 0,               // Move power (default 0 if null)
      accuracy: moveData.accuracy || 100,       // Move accuracy (default 100 if null)
      pp: moveData.pp || 10                     // Move PP (default 10 if null)
    });
  }

  // Return Pokémon object with name, fixed HP, and detailed moves
  return {
    name: data.name,
    hp: 300,          // Default HP for simplicity
    moves: detailedMoves
  };
}

// Function to update the HP bars in the UI
function updateHPBars() {
  // Update player HP bar width based on current HP
  document.getElementById("playerHP").style.width = (player.hp / 300 * 100) + "%";

  // Update bot HP bar width based on current HP
  document.getElementById("botHP").style.width = (bot.hp / 300 * 100) + "%";
}

// Function to log messages to the battle log
function log(msg) {
  const logBox = document.getElementById("log"); // Get log container
  logBox.innerHTML += msg + "<br>";              // Append message
  logBox.scrollTop = logBox.scrollHeight;        // Scroll to bottom
}

// Function to handle attacks
function attack(attacker, defender, move) {
  // Check if move has PP left
  if (move.pp <= 0) {
    log(`${attacker.name} tried to use ${move.name}, but it has no PP left!`);
    return;
  }

  // Random chance to determine if the move hits
  const hitChance = Math.random() * 100;
  if (hitChance > move.accuracy) {
    log(`${attacker.name}'s ${move.name} missed!`);
    move.pp--;  // Reduce PP even if missed
    return;
  }

  // Calculate damage (simplified as move power)
  const damage = move.power;
  defender.hp -= damage;     // Reduce defender's HP
  move.pp--;                 // Reduce move PP

  // Ensure HP doesn't go below 0
  if (defender.hp < 0) defender.hp = 0;

  // Log the attack
  log(`${attacker.name} used ${move.name}! It dealt ${damage} damage.`);

  // Update HP bars in the UI
  updateHPBars();
}

// Function to start the game/battle
async function startGame() {
  const playerInput = document.getElementById("playerPokemon").value.trim(); // Get player input

  // Alert if no Pokémon name is entered
  if (!playerInput) return alert("Please enter a Pokémon name!");

  // Hide setup screen and show battle screen
  document.getElementById("setup").style.display = "none";
  document.getElementById("battle").style.display = "block";

  // Show loading message
  document.getElementById("status").textContent = "Loading battle data...";

  try {
    // Fetch player and bot Pokémon data
    player = await getPokemonData(playerInput);
    bot = await getPokemonData("charmander"); // Bot always uses Charmander

    // Display Pokémon names in UI
    document.getElementById("playerName").textContent = player.name;
    document.getElementById("botName").textContent = bot.name;

    // Update HP bars initially
    updateHPBars();

    // Display player moves as buttons
    const movesContainer = document.getElementById("moves");
    movesContainer.innerHTML = ""; // Clear existing moves
    player.moves.forEach((m, i) => {
      const btn = document.createElement("button"); // Create button for each move
      btn.textContent = `${m.name} (Pow: ${m.power}, Acc: ${m.accuracy}, PP: ${m.pp})`;
      btn.onclick = () => playerTurn(i);           // Set click handler for player's turn
      movesContainer.appendChild(btn);             // Add button to container
    });

    // Update status
    document.getElementById("status").textContent = "Battle Start!";
    log(`Battle Start! ${player.name} vs ${bot.name}`);
  } catch (err) {
    // Handle errors (e.g., invalid Pokémon name)
    alert("Error: " + err.message);
    location.reload(); // Reload page on error
  }
}

// Function to handle player's turn
function playerTurn(index) {
  // Stop if either Pokémon has fainted
  if (player.hp <= 0 || bot.hp <= 0) return;

  const move = player.moves[index]; // Get chosen move
  attack(player, bot, move);        // Perform attack

  // Check if bot fainted
  if (bot.hp <= 0) {
    log(`${bot.name} fainted! You win! 🎉`);
    document.getElementById("status").textContent = "You win! 🎉";
    return;
  }

  // Bot's turn
  const botMove = bot.moves[Math.floor(Math.random() * bot.moves.length)]; // Random move
  attack(bot, player, botMove); // Bot attacks player

  // Check if player fainted
  if (player.hp <= 0) {
    log(`${player.name} fainted! You lost! 💀`);
    document.getElementById("status").textContent = "You lost! 💀";
  }
}
