// Prisoner's Dilemma Game Engine

class PrisonerDilemmaEngine {
    constructor() {
        // Standard prisoner's dilemma payoff matrix
        this.payoffMatrix = {
            'COOPERATE': {
                'COOPERATE': { player1: 3, player2: 3 },  // Reward for mutual cooperation
                'DEFECT': { player1: 0, player2: 5 }      // Sucker's payoff vs temptation
            },
            'DEFECT': {
                'COOPERATE': { player1: 5, player2: 0 },  // Temptation vs sucker's payoff
                'DEFECT': { player1: 1, player2: 1 }      // Punishment for mutual defection
            }
        };
        
        // Built-in strategies
        this.builtInStrategies = {
            'always-cooperate': this.alwaysCooperate.bind(this),
            'always-defect': this.alwaysDefect.bind(this),
            'tit-for-tat': this.titForTat.bind(this),
            'random': this.randomStrategy.bind(this),
            'grudger': this.grudgerStrategy.bind(this),
            'pavlov': this.pavlovStrategy.bind(this)
        };
    }

    // Built-in strategy implementations
    alwaysCooperate(history, roundNumber) {
        return 'COOPERATE';
    }

    alwaysDefect(history, roundNumber) {
        return 'DEFECT';
    }

    titForTat(history, roundNumber) {
        if (roundNumber === 1) {
            return 'COOPERATE';
        }
        return history[history.length - 1].player2;
    }

    randomStrategy(history, roundNumber) {
        return Math.random() < 0.5 ? 'COOPERATE' : 'DEFECT';
    }

    grudgerStrategy(history, roundNumber) {
        if (roundNumber === 1) {
            return 'COOPERATE';
        }
        
        // If opponent ever defected, always defect from now on
        for (let i = 0; i < history.length; i++) {
            if (history[i].player2 === 'DEFECT') {
                return 'DEFECT';
            }
        }
        return 'COOPERATE';
    }

    pavlovStrategy(history, roundNumber) {
        if (roundNumber === 1) {
            return 'COOPERATE';
        }
        
        const lastRound = history[history.length - 1];
        const myLastMove = lastRound.player1;
        const opponentLastMove = lastRound.player2;
        
        // If both cooperated or both defected, repeat the same move
        if (myLastMove === opponentLastMove) {
            return myLastMove;
        }
        // If moves were different, switch
        return myLastMove === 'COOPERATE' ? 'DEFECT' : 'COOPERATE';
    }

    // Calculate payoff for a given move combination
    calculatePayoff(player1Move, player2Move) {
        return this.payoffMatrix[player1Move][player2Move];
    }

    // Apply noise to a move (randomly flip the decision)
    applyNoise(move, noiseLevel) {
        if (Math.random() < noiseLevel) {
            return move === 'COOPERATE' ? 'DEFECT' : 'COOPERATE';
        }
        return move;
    }

    // Run a single game between two strategies
    runGame(strategy1, strategy2, rounds = 100, noiseLevel = 0) {
        const history = [];
        let player1Score = 0;
        let player2Score = 0;
        
        for (let round = 1; round <= rounds; round++) {
            // Get moves from both strategies
            const player1Move = this.executeStrategy(strategy1, history, round, 1);
            const player2Move = this.executeStrategy(strategy2, history, round, 2);
            
            // Apply noise if specified
            const actualPlayer1Move = this.applyNoise(player1Move, noiseLevel);
            const actualPlayer2Move = this.applyNoise(player2Move, noiseLevel);
            
            // Calculate payoffs
            const payoffs = this.calculatePayoff(actualPlayer1Move, actualPlayer2Move);
            
            // Record the round
            const roundResult = {
                round: round,
                player1: actualPlayer1Move,
                player2: actualPlayer2Move,
                player1Score: payoffs.player1,
                player2Score: payoffs.player2,
                player1Total: player1Score + payoffs.player1,
                player2Total: player2Score + payoffs.player2
            };
            
            history.push(roundResult);
            player1Score += payoffs.player1;
            player2Score += payoffs.player2;
        }
        
        return {
            history: history,
            player1Score: player1Score,
            player2Score: player2Score,
            rounds: rounds,
            noiseLevel: noiseLevel
        };
    }

    // Execute a strategy (either built-in or custom algorithm)
    executeStrategy(strategy, history, roundNumber, playerNumber) {
        if (typeof strategy === 'string' && this.builtInStrategies[strategy]) {
            // Built-in strategy
            return this.builtInStrategies[strategy](history, roundNumber);
        } else if (typeof strategy === 'function') {
            // Custom algorithm function
            try {
                // Create context for the algorithm
                const context = this.createAlgorithmContext(history, roundNumber, playerNumber);
                return strategy(context);
            } catch (error) {
                console.error('Error executing custom strategy:', error);
                return 'COOPERATE'; // Default to cooperate on error
            }
        } else {
            console.error('Invalid strategy:', strategy);
            return 'COOPERATE';
        }
    }

    // Create context object for custom algorithms
    createAlgorithmContext(history, roundNumber, playerNumber) {
        const context = {
            roundNumber: roundNumber,
            myLastMove: null,
            opponentLastMove: null,
            history: history
        };
        
        if (history.length > 0) {
            const lastRound = history[history.length - 1];
            if (playerNumber === 1) {
                context.myLastMove = lastRound.player1;
                context.opponentLastMove = lastRound.player2;
            } else {
                context.myLastMove = lastRound.player2;
                context.opponentLastMove = lastRound.player1;
            }
        }
        
        return context;
    }

    // Analyze game results
    analyzeGame(gameResult) {
        const { history, player1Score, player2Score } = gameResult;
        
        // Count move types
        const player1Moves = history.map(round => round.player1);
        const player2Moves = history.map(round => round.player2);
        
        const player1Cooperates = player1Moves.filter(move => move === 'COOPERATE').length;
        const player1Defects = player1Moves.filter(move => move === 'DEFECT').length;
        const player2Cooperates = player2Moves.filter(move => move === 'COOPERATE').length;
        const player2Defects = player2Moves.filter(move => move === 'DEFECT').length;
        
        // Calculate cooperation rates
        const player1CooperationRate = player1Cooperates / history.length;
        const player2CooperationRate = player2Cooperates / history.length;
        
        // Determine winner
        let winner = 'tie';
        if (player1Score > player2Score) {
            winner = 'player1';
        } else if (player2Score > player1Score) {
            winner = 'player2';
        }
        
        // Calculate mutual cooperation and defection
        const mutualCooperation = history.filter(round => 
            round.player1 === 'COOPERATE' && round.player2 === 'COOPERATE'
        ).length;
        
        const mutualDefection = history.filter(round => 
            round.player1 === 'DEFECT' && round.player2 === 'DEFECT'
        ).length;
        
        return {
            winner: winner,
            player1Score: player1Score,
            player2Score: player2Score,
            player1CooperationRate: player1CooperationRate,
            player2CooperationRate: player2CooperationRate,
            mutualCooperation: mutualCooperation,
            mutualDefection: mutualDefection,
            totalRounds: history.length,
            scoreDifference: Math.abs(player1Score - player2Score)
        };
    }

    // Generate game log for display
    generateGameLog(gameResult, maxLogEntries = 50) {
        const { history } = gameResult;
        const logEntries = [];
        
        // Show first few rounds and last few rounds if there are many
        let roundsToShow = history;
        if (history.length > maxLogEntries) {
            const firstHalf = Math.floor(maxLogEntries / 2);
            const lastHalf = maxLogEntries - firstHalf;
            roundsToShow = [
                ...history.slice(0, firstHalf),
                { round: '...', player1: '...', player2: '...', player1Score: '...', player2Score: '...' },
                ...history.slice(-lastHalf)
            ];
        }
        
        roundsToShow.forEach(round => {
            if (round.round === '...') {
                logEntries.push({
                    round: '...',
                    text: '... (middle rounds omitted) ...',
                    class: 'log-separator'
                });
            } else {
                const player1Emoji = round.player1 === 'COOPERATE' ? '🤝' : '⚔️';
                const player2Emoji = round.player2 === 'COOPERATE' ? '🤝' : '⚔️';
                const text = `Round ${round.round}: You ${player1Emoji} (${round.player1}) vs Opponent ${player2Emoji} (${round.player2}) - Scores: ${round.player1Score} vs ${round.player2Score}`;
                
                logEntries.push({
                    round: round.round,
                    text: text,
                    class: round.player1 === 'COOPERATE' ? 'cooperate' : 'defect'
                });
            }
        });
        
        return logEntries;
    }

    // Get strategy description
    getStrategyDescription(strategyName) {
        const descriptions = {
            'always-cooperate': 'Always cooperates, regardless of opponent behavior. Very trusting but vulnerable to exploitation.',
            'always-defect': 'Always defects, regardless of opponent behavior. Maximizes individual gain but prevents cooperation.',
            'tit-for-tat': 'Starts by cooperating, then copies the opponent\'s last move. Forgiving and retaliatory.',
            'random': 'Makes random decisions with 50/50 probability. Unpredictable but not strategic.',
            'grudger': 'Starts by cooperating, but if opponent ever defects, always defects from then on. Forgiving until betrayed.',
            'pavlov': 'Repeats last move if both players did the same thing, switches if they were different. Win-stay, lose-shift.'
        };
        
        return descriptions[strategyName] || 'Custom algorithm';
    }

    // Validate algorithm code
    validateAlgorithm(code) {
        try {
            // Try to create a function from the code
            const func = new Function('context', code);
            
            // Test with a simple context
            const testContext = {
                roundNumber: 1,
                myLastMove: null,
                opponentLastMove: null,
                history: []
            };
            
            const result = func(testContext);
            
            // Check if result is valid
            if (result !== 'COOPERATE' && result !== 'DEFECT') {
                return {
                    valid: false,
                    error: 'Algorithm must return either "COOPERATE" or "DEFECT"'
                };
            }
            
            return { valid: true, error: null };
        } catch (error) {
            return {
                valid: false,
                error: `Syntax error: ${error.message}`
            };
        }
    }
}

// Export for use in main application
window.PrisonerDilemmaEngine = PrisonerDilemmaEngine;

