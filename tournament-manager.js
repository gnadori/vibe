// Tournament Manager - Handles tournament creation, execution, and results

class TournamentManager {
    constructor(gameEngine) {
        this.gameEngine = gameEngine;
        this.currentTournament = null;
        this.tournamentHistory = [];
        this.leaderboard = [];
    }

    // Create a new tournament
    createTournament(type, rounds, participants = []) {
        const tournament = {
            id: this.generateTournamentId(),
            type: type,
            rounds: rounds,
            participants: participants,
            results: [],
            status: 'created',
            createdAt: Date.now(),
            completedAt: null
        };

        this.currentTournament = tournament;
        return tournament;
    }

    // Add participant to tournament
    addParticipant(name, strategy) {
        if (!this.currentTournament) {
            throw new Error('No active tournament');
        }

        const participant = {
            id: this.generateParticipantId(),
            name: name,
            strategy: strategy,
            wins: 0,
            losses: 0,
            ties: 0,
            totalScore: 0,
            gamesPlayed: 0
        };

        this.currentTournament.participants.push(participant);
        return participant;
    }

    // Run the tournament
    async runTournament() {
        if (!this.currentTournament) {
            throw new Error('No active tournament');
        }

        this.currentTournament.status = 'running';
        const participants = this.currentTournament.participants;
        const rounds = this.currentTournament.rounds;

        // Add built-in strategies if not enough participants
        if (participants.length < 4) {
            this.addBuiltInStrategies();
        }

        const results = [];

        switch (this.currentTournament.type) {
            case 'round-robin':
                results.push(...await this.runRoundRobin(participants, rounds));
                break;
            case 'elimination':
                results.push(...await this.runElimination(participants, rounds));
                break;
            case 'swiss':
                results.push(...await this.runSwiss(participants, rounds));
                break;
            default:
                throw new Error('Unknown tournament type');
        }

        this.currentTournament.results = results;
        this.currentTournament.status = 'completed';
        this.currentTournament.completedAt = Date.now();

        // Update leaderboard
        this.updateLeaderboard();

        // Save to history
        this.tournamentHistory.push({ ...this.currentTournament });

        return this.currentTournament;
    }

    // Run round-robin tournament
    async runRoundRobin(participants, rounds) {
        const results = [];
        const totalGames = (participants.length * (participants.length - 1)) / 2;

        for (let i = 0; i < participants.length; i++) {
            for (let j = i + 1; j < participants.length; j++) {
                const player1 = participants[i];
                const player2 = participants[j];

                // Run the game
                const gameResult = this.gameEngine.runGame(
                    player1.strategy,
                    player2.strategy,
                    rounds
                );

                const analysis = this.gameEngine.analyzeGame(gameResult);

                // Update participant stats
                this.updateParticipantStats(player1, player2, analysis);

                // Record match result
                const matchResult = {
                    player1: player1,
                    player2: player2,
                    gameResult: gameResult,
                    analysis: analysis,
                    timestamp: Date.now()
                };

                results.push(matchResult);

                // Update progress (for UI)
                this.updateTournamentProgress(results.length, totalGames);
            }
        }

        return results;
    }

    // Run single elimination tournament
    async runElimination(participants, rounds) {
        const results = [];
        let currentRound = [...participants];
        let roundNumber = 1;

        while (currentRound.length > 1) {
            const nextRound = [];
            const roundResults = [];

            for (let i = 0; i < currentRound.length; i += 2) {
                if (i + 1 < currentRound.length) {
                    const player1 = currentRound[i];
                    const player2 = currentRound[i + 1];

                    // Run the game
                    const gameResult = this.gameEngine.runGame(
                        player1.strategy,
                        player2.strategy,
                        rounds
                    );

                    const analysis = this.gameEngine.analyzeGame(gameResult);

                    // Determine winner
                    let winner, loser;
                    if (analysis.winner === 'player1') {
                        winner = player1;
                        loser = player2;
                    } else if (analysis.winner === 'player2') {
                        winner = player2;
                        loser = player1;
                    } else {
                        // Tie - use random selection for elimination
                        winner = Math.random() < 0.5 ? player1 : player2;
                        loser = winner === player1 ? player2 : player1;
                    }

                    // Update stats
                    winner.wins++;
                    loser.losses++;
                    winner.totalScore += analysis.winner === 'player1' ? analysis.player1Score : analysis.player2Score;
                    loser.totalScore += analysis.winner === 'player1' ? analysis.player2Score : analysis.player1Score;
                    winner.gamesPlayed++;
                    loser.gamesPlayed++;

                    // Record match result
                    const matchResult = {
                        round: roundNumber,
                        player1: player1,
                        player2: player2,
                        winner: winner,
                        loser: loser,
                        gameResult: gameResult,
                        analysis: analysis,
                        timestamp: Date.now()
                    };

                    roundResults.push(matchResult);
                    nextRound.push(winner);
                } else {
                    // Odd number of participants - bye
                    nextRound.push(currentRound[i]);
                }
            }

            results.push(...roundResults);
            currentRound = nextRound;
            roundNumber++;

            // Update progress
            this.updateTournamentProgress(roundNumber, Math.ceil(Math.log2(participants.length)));
        }

        return results;
    }

    // Run Swiss system tournament
    async runSwiss(participants, rounds) {
        const results = [];
        const totalRounds = Math.ceil(Math.log2(participants.length)) + 1;

        for (let round = 1; round <= totalRounds; round++) {
            // Pair participants based on current standings
            const pairs = this.pairSwissRound(participants);

            const roundResults = [];
            for (const pair of pairs) {
                const player1 = pair[0];
                const player2 = pair[1];

                // Run the game
                const gameResult = this.gameEngine.runGame(
                    player1.strategy,
                    player2.strategy,
                    rounds
                );

                const analysis = this.gameEngine.analyzeGame(gameResult);

                // Update participant stats
                this.updateParticipantStats(player1, player2, analysis);

                // Record match result
                const matchResult = {
                    round: round,
                    player1: player1,
                    player2: player2,
                    gameResult: gameResult,
                    analysis: analysis,
                    timestamp: Date.now()
                };

                roundResults.push(matchResult);
            }

            results.push(...roundResults);

            // Update progress
            this.updateTournamentProgress(round, totalRounds);
        }

        return results;
    }

    // Pair participants for Swiss system
    pairSwissRound(participants) {
        // Sort by score (wins - losses)
        const sorted = [...participants].sort((a, b) => {
            const scoreA = a.wins - a.losses;
            const scoreB = b.wins - b.losses;
            if (scoreA !== scoreB) return scoreB - scoreA;
            return b.totalScore - a.totalScore; // Tiebreaker by total score
        });

        const pairs = [];
        const used = new Set();

        for (let i = 0; i < sorted.length; i++) {
            if (used.has(i)) continue;

            // Find best opponent
            let bestOpponent = -1;
            for (let j = i + 1; j < sorted.length; j++) {
                if (used.has(j)) continue;
                if (bestOpponent === -1) bestOpponent = j;
                // Prefer opponents with similar scores
                const scoreDiff1 = Math.abs((sorted[i].wins - sorted[i].losses) - (sorted[bestOpponent].wins - sorted[bestOpponent].losses));
                const scoreDiff2 = Math.abs((sorted[i].wins - sorted[i].losses) - (sorted[j].wins - sorted[j].losses));
                if (scoreDiff2 < scoreDiff1) bestOpponent = j;
            }

            if (bestOpponent !== -1) {
                pairs.push([sorted[i], sorted[bestOpponent]]);
                used.add(i);
                used.add(bestOpponent);
            }
        }

        return pairs;
    }

    // Update participant statistics
    updateParticipantStats(player1, player2, analysis) {
        player1.gamesPlayed++;
        player2.gamesPlayed++;

        if (analysis.winner === 'player1') {
            player1.wins++;
            player2.losses++;
        } else if (analysis.winner === 'player2') {
            player2.wins++;
            player1.losses++;
        } else {
            player1.ties++;
            player2.ties++;
        }

        player1.totalScore += analysis.player1Score;
        player2.totalScore += analysis.player2Score;
    }

    // Update tournament progress (for UI)
    updateTournamentProgress(current, total) {
        const progress = (current / total) * 100;
        // This would be used to update a progress bar in the UI
        console.log(`Tournament progress: ${progress.toFixed(1)}%`);
    }

    // Add built-in strategies to tournament
    addBuiltInStrategies() {
        const builtInStrategies = [
            'always-cooperate',
            'always-defect',
            'tit-for-tat',
            'random',
            'grudger',
            'pavlov'
        ];

        builtInStrategies.forEach(strategyName => {
            const existing = this.currentTournament.participants.find(p => p.name === strategyName);
            if (!existing) {
                this.addParticipant(strategyName, strategyName);
            }
        });
    }

    // Update leaderboard
    updateLeaderboard() {
        if (!this.currentTournament) return;

        const participants = [...this.currentTournament.participants];
        
        // Sort by wins, then by total score
        participants.sort((a, b) => {
            const winsA = a.wins;
            const winsB = b.wins;
            if (winsA !== winsB) return winsB - winsA;
            return b.totalScore - a.totalScore;
        });

        this.leaderboard = participants.map((participant, index) => ({
            rank: index + 1,
            name: participant.name,
            wins: participant.wins,
            losses: participant.losses,
            ties: participant.ties,
            totalScore: participant.totalScore,
            winRate: participant.gamesPlayed > 0 ? (participant.wins / participant.gamesPlayed * 100).toFixed(1) : 0
        }));
    }

    // Get tournament statistics
    getTournamentStats() {
        if (!this.currentTournament) return null;

        const participants = this.currentTournament.participants;
        const totalGames = this.currentTournament.results.length;
        
        const totalCooperation = participants.reduce((sum, p) => {
            const games = this.currentTournament.results.filter(r => 
                r.player1.id === p.id || r.player2.id === p.id
            );
            return sum + games.reduce((gameSum, game) => {
                const analysis = game.analysis;
                return gameSum + (analysis.player1CooperationRate + analysis.player2CooperationRate) / 2;
            }, 0);
        }, 0);

        const averageCooperation = totalCooperation / (participants.length * totalGames);

        return {
            totalParticipants: participants.length,
            totalGames: totalGames,
            averageCooperation: (averageCooperation * 100).toFixed(1),
            tournamentType: this.currentTournament.type,
            duration: this.currentTournament.completedAt - this.currentTournament.createdAt
        };
    }

    // Generate unique tournament ID
    generateTournamentId() {
        return 'tournament_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Generate unique participant ID
    generateParticipantId() {
        return 'participant_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Get tournament history
    getTournamentHistory() {
        return this.tournamentHistory;
    }

    // Get current leaderboard
    getLeaderboard() {
        return this.leaderboard;
    }

    // Clear current tournament
    clearTournament() {
        this.currentTournament = null;
    }

    // Export tournament results
    exportTournamentResults() {
        if (!this.currentTournament) return null;

        return {
            tournament: this.currentTournament,
            leaderboard: this.leaderboard,
            stats: this.getTournamentStats(),
            exportedAt: Date.now()
        };
    }

    // Get participant performance analysis
    getParticipantAnalysis(participantId) {
        if (!this.currentTournament) return null;

        const participant = this.currentTournament.participants.find(p => p.id === participantId);
        if (!participant) return null;

        const games = this.currentTournament.results.filter(r => 
            r.player1.id === participantId || r.player2.id === participantId
        );

        const cooperationRates = games.map(game => {
            const analysis = game.analysis;
            return game.player1.id === participantId ? 
                analysis.player1CooperationRate : 
                analysis.player2CooperationRate;
        });

        const averageCooperation = cooperationRates.reduce((sum, rate) => sum + rate, 0) / cooperationRates.length;

        return {
            participant: participant,
            gamesPlayed: games.length,
            averageCooperation: (averageCooperation * 100).toFixed(1),
            performance: this.calculatePerformanceRating(participant)
        };
    }

    // Calculate performance rating
    calculatePerformanceRating(participant) {
        const winRate = participant.gamesPlayed > 0 ? participant.wins / participant.gamesPlayed : 0;
        const scorePerGame = participant.gamesPlayed > 0 ? participant.totalScore / participant.gamesPlayed : 0;
        
        // Simple rating system (0-1000)
        const rating = (winRate * 500) + (scorePerGame * 10);
        return Math.min(1000, Math.max(0, Math.round(rating)));
    }
}

// Export for use in main application
window.TournamentManager = TournamentManager;

