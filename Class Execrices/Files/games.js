// game.js
import inquirer from "inquirer";
import fetch from "node-fetch"; // Required for Node.js

const API_URL = "https://pokeapi.co/api/v2/pokemon/";

let player, bot;

// Fetch Pokémon data from the API
async function getPokemonData(name) {
  const res = await fetch(API_URL + name.toLowerCase());
  if (!res.ok) throw new Error("Pokémon not found");
  const data = await res.json();

  const moves = data.moves.slice(0, 5);
  const detailedMoves = [];

  for (const move of moves) {
    const moveRes = await fetch(move.move.url);
    const moveData = await moveRes.json();
    detailedMoves.push({
      name: moveData.name,
      power: moveData.power || 0,
      accuracy: moveData.accuracy || 100,
      pp: moveData.pp || 10
    });
  }

  return { name: data.name, hp: 300, moves: detailedMoves };
}

// Log messages to console
function log(msg) {
  console.log(msg);
}

// Attack function
function attack(attacker, defender, move) {
  if (move.pp <= 0) {
    log(`${attacker.name} tried to use ${move.name}, but it has no PP left!`);
    return;
  }

  const hitChance = Math.random() * 100;
  if (hitChance > move.accuracy) {
    log(`${attacker.name}'s ${move.name} missed!`);
    move.pp--;
    return;
  }

  const damage = move.power;
  defender.hp -= damage;
  move.pp--;
  if (defender.hp < 0) defender.hp = 0;

  log(`${attacker.name} used ${move.name}! It dealt ${damage} damage.`);
  log(`${defender.name} HP: ${defender.hp}`);
}

// Player turn
async function playerTurn() {
  const choices = player.moves.map((m, i) => `${i + 1}. ${m.name} (Pow:${m.power}, Acc:${m.accuracy}, PP:${m.pp})`);
  const answer = await inquirer.prompt([
    { type: "list", name: "move", message: "Choose your move:", choices }
  ]);
  const index = parseInt(answer.move.split(".")[0], 10) - 1;
  attack(player, bot, player.moves[index]);
}

// Bot turn
function botTurn() {
  const botMove = bot.moves[Math.floor(Math.random() * bot.moves.length)];
  attack(bot, player, botMove);
}

// Main game loop
async function startGame() {
  const { playerPokemon } = await inquirer.prompt([
    { type: "input", name: "playerPokemon", message: "Enter your Pokémon:" }
  ]);

  try {
    player = await getPokemonData(playerPokemon);
    bot = await getPokemonData("charmander"); // Bot Pokémon

    log(`\nBattle Start! ${player.name} vs ${bot.name}\n`);

    while (player.hp > 0 && bot.hp > 0) {
      await playerTurn();
      if (bot.hp <= 0) break;
      botTurn();
    }

    if (player.hp <= 0) log(`\n${player.name} fainted! You lost! 💀`);
    else log(`\n${bot.name} fainted! You win! 🎉`);
  } catch (err) {
    log("Error: " + err.message);
  }
}

// Start the game
startGame();
