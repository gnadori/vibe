// Main Application - Prisoner's Dilemma Algorithm Designer

class PrisonerDilemmaApp {
    constructor() {
        this.gameEngine = new PrisonerDilemmaEngine();
        this.algorithmExecutor = new AlgorithmExecutor();
        this.tournamentManager = new TournamentManager(this.gameEngine);
        this.currentAlgorithm = null;
        this.algorithmLibrary = [];
        
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.algorithmExecutor.initializeWorkspace();
        this.loadAlgorithmLibrary();
        this.updateUI();
    }

    // Setup event listeners
    setupEventListeners() {
        // Algorithm controls
        document.getElementById('new-algorithm').addEventListener('click', () => {
            this.algorithmExecutor.newAlgorithm();
            this.updateUI();
        });

        document.getElementById('save-algorithm').addEventListener('click', () => {
            this.saveAlgorithm();
        });

        document.getElementById('load-algorithm').addEventListener('click', () => {
            this.showLoadAlgorithmDialog();
        });

        document.getElementById('clear-workspace').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear the workspace?')) {
                this.algorithmExecutor.clearWorkspace();
                this.updateUI();
            }
        });

        // Testing controls
        document.getElementById('test-algorithm').addEventListener('click', () => {
            this.testAlgorithm();
        });

        document.getElementById('run-simulation').addEventListener('click', () => {
            this.runSimulation();
        });

        // Tournament controls
        document.getElementById('create-tournament').addEventListener('click', () => {
            this.createTournament();
        });

        document.getElementById('join-tournament').addEventListener('click', () => {
            this.joinTournament();
        });

        document.getElementById('view-leaderboard').addEventListener('click', () => {
            this.showLeaderboard();
        });

        // Library controls
        document.getElementById('add-to-library').addEventListener('click', () => {
            this.addToLibrary();
        });

        // Help
        document.getElementById('help-button').addEventListener('click', () => {
            this.showHelp();
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.hideHelp();
        });

        // Noise slider
        document.getElementById('noise').addEventListener('input', (e) => {
            document.getElementById('noise-value').textContent = (e.target.value * 100).toFixed(0) + '%';
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('help-modal');
            if (e.target === modal) {
                this.hideHelp();
            }
        });
    }

    // Update UI elements
    updateUI() {
        this.updateAlgorithmInfo();
        this.updateLibraryDisplay();
    }

    // Update algorithm information
    updateAlgorithmInfo() {
        const stats = this.algorithmExecutor.getAlgorithmStats();
        const hasReturn = this.algorithmExecutor.hasReturnStatement();
        
        if (!hasReturn) {
            this.showMessage('Warning: Your algorithm needs a return statement to work properly!', 'warning');
        }
    }

    // Test algorithm against selected opponent
    testAlgorithm() {
        try {
            // Compile the algorithm
            const compilation = this.algorithmExecutor.compileAlgorithm();
            if (!compilation.success) {
                this.showMessage(`Compilation error: ${compilation.error}`, 'error');
                return;
            }

            // Get test parameters
            const opponentStrategy = document.getElementById('opponent-strategy').value;
            const rounds = parseInt(document.getElementById('rounds').value);
            const noise = parseFloat(document.getElementById('noise').value);

            // Run the test
            const gameResult = this.gameEngine.runGame(
                compilation.algorithm,
                opponentStrategy,
                rounds,
                noise
            );

            // Analyze results
            const analysis = this.gameEngine.analyzeGame(gameResult);
            const gameLog = this.gameEngine.generateGameLog(gameResult);

            // Update UI with results
            this.displayTestResults(analysis, gameLog);

            this.showMessage('Test completed successfully!', 'success');

        } catch (error) {
            this.showMessage(`Test failed: ${error.message}`, 'error');
        }
    }

    // Run simulation with multiple opponents
    runSimulation() {
        try {
            // Compile the algorithm
            const compilation = this.algorithmExecutor.compileAlgorithm();
            if (!compilation.success) {
                this.showMessage(`Compilation error: ${compilation.error}`, 'error');
                return;
            }

            const rounds = parseInt(document.getElementById('rounds').value);
            const noise = parseFloat(document.getElementById('noise').value);

            // Test against all built-in strategies
            const strategies = Object.keys(this.gameEngine.builtInStrategies);
            const results = [];

            for (const strategy of strategies) {
                const gameResult = this.gameEngine.runGame(
                    compilation.algorithm,
                    strategy,
                    rounds,
                    noise
                );
                const analysis = this.gameEngine.analyzeGame(gameResult);
                results.push({
                    opponent: strategy,
                    analysis: analysis,
                    description: this.gameEngine.getStrategyDescription(strategy)
                });
            }

            // Display simulation results
            this.displaySimulationResults(results);

            this.showMessage('Simulation completed successfully!', 'success');

        } catch (error) {
            this.showMessage(`Simulation failed: ${error.message}`, 'error');
        }
    }

    // Display test results
    displayTestResults(analysis, gameLog) {
        // Update score display
        document.getElementById('your-score').textContent = analysis.player1Score;
        document.getElementById('opponent-score').textContent = analysis.player2Score;
        
        const winRate = analysis.winner === 'player1' ? '100%' : 
                       analysis.winner === 'player2' ? '0%' : '50%';
        document.getElementById('win-rate').textContent = winRate;

        // Update game log
        const logContent = document.getElementById('game-log-content');
        logContent.innerHTML = '';
        
        gameLog.forEach(entry => {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${entry.class}`;
            logEntry.textContent = entry.text;
            logContent.appendChild(logEntry);
        });
    }

    // Display simulation results
    displaySimulationResults(results) {
        // Create a summary table
        let summaryHtml = '<h4>Simulation Summary</h4><table class="results-table">';
        summaryHtml += '<tr><th>Opponent</th><th>Your Score</th><th>Opponent Score</th><th>Winner</th><th>Cooperation Rate</th></tr>';
        
        let totalWins = 0;
        let totalScore = 0;
        let totalOpponentScore = 0;

        results.forEach(result => {
            const analysis = result.analysis;
            const isWin = analysis.winner === 'player1';
            const isTie = analysis.winner === 'tie';
            
            if (isWin) totalWins++;
            totalScore += analysis.player1Score;
            totalOpponentScore += analysis.player2Score;

            summaryHtml += `<tr>
                <td>${result.opponent}</td>
                <td>${analysis.player1Score}</td>
                <td>${analysis.player2Score}</td>
                <td>${isWin ? 'You Win' : isTie ? 'Tie' : 'Opponent Wins'}</td>
                <td>${(analysis.player1CooperationRate * 100).toFixed(1)}%</td>
            </tr>`;
        });

        summaryHtml += '</table>';

        // Add overall statistics
        const winRate = (totalWins / results.length * 100).toFixed(1);
        const avgScore = (totalScore / results.length).toFixed(1);
        const avgOpponentScore = (totalOpponentScore / results.length).toFixed(1);

        summaryHtml += `<div class="simulation-stats">
            <h4>Overall Performance</h4>
            <p>Win Rate: ${winRate}% (${totalWins}/${results.length})</p>
            <p>Average Score: ${avgScore}</p>
            <p>Average Opponent Score: ${avgOpponentScore}</p>
        </div>`;

        // Display in game log area
        const logContent = document.getElementById('game-log-content');
        logContent.innerHTML = summaryHtml;
    }

    // Create tournament
    createTournament() {
        const type = document.getElementById('tournament-type').value;
        const rounds = parseInt(document.getElementById('tournament-rounds').value);

        // Compile current algorithm
        const compilation = this.algorithmExecutor.compileAlgorithm();
        if (!compilation.success) {
            this.showMessage(`Cannot create tournament: ${compilation.error}`, 'error');
            return;
        }

        // Create tournament
        const tournament = this.tournamentManager.createTournament(type, rounds);
        
        // Add current algorithm
        const algorithmName = document.getElementById('algorithm-name').textContent;
        this.tournamentManager.addParticipant(algorithmName, compilation.algorithm);

        // Run tournament
        this.runTournament();
    }

    // Join existing tournament
    joinTournament() {
        // For now, just create a new tournament
        this.createTournament();
    }

    // Run the current tournament
    async runTournament() {
        try {
            this.showMessage('Tournament starting...', 'info');
            
            const tournament = await this.tournamentManager.runTournament();
            
            // Display results
            this.displayTournamentResults(tournament);
            
            this.showMessage('Tournament completed!', 'success');
        } catch (error) {
            this.showMessage(`Tournament failed: ${error.message}`, 'error');
        }
    }

    // Display tournament results
    displayTournamentResults(tournament) {
        const leaderboard = this.tournamentManager.getLeaderboard();
        const stats = this.tournamentManager.getTournamentStats();

        // Update leaderboard display
        const leaderboardContent = document.getElementById('leaderboard-content');
        leaderboardContent.innerHTML = '';

        leaderboard.forEach(participant => {
            const item = document.createElement('div');
            item.className = `leaderboard-item rank-${participant.rank}`;
            item.innerHTML = `
                <span class="rank">#${participant.rank}</span>
                <span class="algorithm-name">${participant.name}</span>
                <span class="score">${participant.totalScore} pts</span>
            `;
            leaderboardContent.appendChild(item);
        });

        // Update tournament stats
        const statsContent = document.getElementById('tournament-stats-content');
        statsContent.innerHTML = `
            <div class="stat-item">
                <span>Participants:</span>
                <span>${stats.totalParticipants}</span>
            </div>
            <div class="stat-item">
                <span>Total Games:</span>
                <span>${stats.totalGames}</span>
            </div>
            <div class="stat-item">
                <span>Avg Cooperation:</span>
                <span>${stats.averageCooperation}%</span>
            </div>
            <div class="stat-item">
                <span>Tournament Type:</span>
                <span>${stats.tournamentType}</span>
            </div>
        `;
    }

    // Show leaderboard
    showLeaderboard() {
        const leaderboard = this.tournamentManager.getLeaderboard();
        if (leaderboard.length === 0) {
            this.showMessage('No tournament results available. Create a tournament first!', 'info');
            return;
        }

        this.displayTournamentResults(this.tournamentManager.currentTournament);
    }

    // Save algorithm
    saveAlgorithm() {
        const name = prompt('Enter algorithm name:');
        if (!name) return;

        const result = this.algorithmExecutor.saveAlgorithm(name);
        if (result.success) {
            this.showMessage(`Algorithm "${name}" saved successfully!`, 'success');
            document.getElementById('algorithm-name').textContent = name;
            this.loadAlgorithmLibrary();
        } else {
            this.showMessage(`Save failed: ${result.error}`, 'error');
        }
    }

    // Show load algorithm dialog
    showLoadAlgorithmDialog() {
        const savedNames = this.algorithmExecutor.getSavedAlgorithmNames();
        if (savedNames.length === 0) {
            this.showMessage('No saved algorithms found.', 'info');
            return;
        }

        const name = prompt(`Enter algorithm name to load:\n\nAvailable: ${savedNames.join(', ')}`);
        if (!name) return;

        const result = this.algorithmExecutor.loadAlgorithm(name);
        if (result.success) {
            this.showMessage(`Algorithm "${name}" loaded successfully!`, 'success');
            this.updateUI();
        } else {
            this.showMessage(`Load failed: ${result.error}`, 'error');
        }
    }

    // Add current algorithm to library
    addToLibrary() {
        const compilation = this.algorithmExecutor.compileAlgorithm();
        if (!compilation.success) {
            this.showMessage(`Cannot add to library: ${compilation.error}`, 'error');
            return;
        }

        const name = document.getElementById('algorithm-name').textContent;
        const description = this.algorithmExecutor.generateAlgorithmDescription();
        const stats = this.algorithmExecutor.getAlgorithmStats();

        const algorithm = {
            name: name,
            description: description,
            code: compilation.code,
            stats: stats,
            timestamp: Date.now()
        };

        this.algorithmLibrary.push(algorithm);
        this.saveAlgorithmLibrary();
        this.updateLibraryDisplay();
        this.showMessage(`Algorithm "${name}" added to library!`, 'success');
    }

    // Load algorithm library
    loadAlgorithmLibrary() {
        try {
            const saved = localStorage.getItem('prisonerDilemmaLibrary');
            this.algorithmLibrary = saved ? JSON.parse(saved) : [];
        } catch (error) {
            this.algorithmLibrary = [];
        }
    }

    // Save algorithm library
    saveAlgorithmLibrary() {
        localStorage.setItem('prisonerDilemmaLibrary', JSON.stringify(this.algorithmLibrary));
    }

    // Update library display
    updateLibraryDisplay() {
        const libraryContent = document.getElementById('library-content');
        libraryContent.innerHTML = '';

        this.algorithmLibrary.forEach((algorithm, index) => {
            const item = document.createElement('div');
            item.className = 'library-item';
            item.innerHTML = `
                <h4>${algorithm.name}</h4>
                <p>${algorithm.description}</p>
                <div class="stats">
                    <span>Blocks: ${algorithm.stats.totalBlocks}</span>
                    <span>Complexity: ${algorithm.stats.complexity}</span>
                </div>
                <div class="library-controls">
                    <button onclick="app.loadFromLibrary(${index})" class="btn btn-primary">Load</button>
                    <button onclick="app.removeFromLibrary(${index})" class="btn btn-warning">Remove</button>
                </div>
            `;
            libraryContent.appendChild(item);
        });
    }

    // Load algorithm from library
    loadFromLibrary(index) {
        const algorithm = this.algorithmLibrary[index];
        if (!algorithm) return;

        // Clear workspace and load the algorithm
        this.algorithmExecutor.clearWorkspace();
        
        // For now, just update the name and show a message
        // In a full implementation, you'd need to convert the code back to blocks
        document.getElementById('algorithm-name').textContent = algorithm.name;
        this.showMessage(`Algorithm "${algorithm.name}" loaded from library!`, 'success');
    }

    // Remove algorithm from library
    removeFromLibrary(index) {
        if (confirm('Are you sure you want to remove this algorithm from the library?')) {
            this.algorithmLibrary.splice(index, 1);
            this.saveAlgorithmLibrary();
            this.updateLibraryDisplay();
            this.showMessage('Algorithm removed from library.', 'success');
        }
    }

    // Show help modal
    showHelp() {
        document.getElementById('help-modal').style.display = 'block';
    }

    // Hide help modal
    hideHelp() {
        document.getElementById('help-modal').style.display = 'none';
    }

    // Show message to user
    showMessage(message, type = 'info') {
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;

        // Add to top of container
        const container = document.querySelector('.container');
        container.insertBefore(messageEl, container.firstChild);

        // Remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 5000);
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PrisonerDilemmaApp();
});

