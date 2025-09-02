# 🧠 Prisoner's Dilemma Algorithm Designer

A comprehensive web-based game where you can create, test, and compete with your own prisoner's dilemma algorithms using a visual Blockly interface.

## 🎯 Features

### 🎨 Visual Algorithm Designer
- **Blockly Interface**: Drag-and-drop visual programming for creating algorithms
- **Custom Blocks**: Specialized blocks for prisoner's dilemma decisions
- **Real-time Validation**: Instant feedback on algorithm structure
- **Algorithm Library**: Save and manage your created algorithms

### 🧪 Testing & Simulation
- **Single Opponent Testing**: Test your algorithm against specific strategies
- **Multi-Strategy Simulation**: Run against all built-in strategies at once
- **Configurable Parameters**: Adjust rounds, noise levels, and opponent strategies
- **Detailed Results**: Comprehensive analysis of performance and cooperation rates

### 🏆 Tournament System
- **Multiple Tournament Types**: Round-robin, single elimination, and Swiss system
- **Built-in Strategies**: Compete against classic strategies like Tit-for-Tat, Always Cooperate, etc.
- **Leaderboards**: Track performance across tournaments
- **Statistical Analysis**: Detailed tournament statistics and participant analysis

### 📚 Built-in Strategies
- **Always Cooperate**: Always chooses to cooperate
- **Always Defect**: Always chooses to defect
- **Tit-for-Tat**: Starts with cooperation, then copies opponent's last move
- **Random**: Makes random decisions (50/50)
- **Grudger**: Cooperates until opponent defects, then always defects
- **Pavlov**: Win-stay, lose-shift strategy

## 🚀 Getting Started

1. **Open the Game**: Simply open `index.html` in your web browser
2. **Create an Algorithm**: Use the Blockly interface to build your strategy
3. **Test Your Algorithm**: Use the testing section to see how it performs
4. **Join Tournaments**: Compete against other strategies in tournaments

## 🎮 How to Play

### Building Algorithms

The game uses a visual programming interface where you drag blocks to create your algorithm:

#### Available Block Categories:

**Decisions**
- `Decision`: Choose to cooperate or defect
- `Random Decision`: Make a random choice
- `Return Decision`: End the algorithm with a decision

**Game State**
- `Opponent's Last Move`: Check what your opponent did last round
- `My Last Move`: Check what you did last round
- `Round Number`: Get the current round number

**Logic**
- `If/Then/Else`: Conditional statements
- `Move Equals`: Compare moves
- `Number Equals/Less Than/Greater Than`: Compare numbers

**Math**
- `Number Math`: Basic arithmetic operations
- `Number Constant`: Use constant values

### Example Algorithm: Simple Tit-for-Tat

```
If Round Number equals 1:
    Return Cooperate
Else:
    If Opponent's Last Move equals Cooperate:
        Return Cooperate
    Else:
        Return Defect
```

### Testing Your Algorithm

1. **Single Test**: Choose an opponent strategy and run a test
2. **Simulation**: Test against all built-in strategies at once
3. **Parameters**: Adjust number of rounds and noise level
4. **Results**: View detailed scores, cooperation rates, and game logs

### Tournament Participation

1. **Create Tournament**: Set up a new tournament with your algorithm
2. **Tournament Types**:
   - **Round Robin**: Every algorithm plays every other algorithm
   - **Single Elimination**: Knockout tournament format
   - **Swiss System**: Multiple rounds with pairing based on performance
3. **Results**: View leaderboards and detailed statistics

## 🎲 Prisoner's Dilemma Rules

The classic prisoner's dilemma payoff matrix:

|                | Opponent Cooperates | Opponent Defects |
|----------------|-------------------|------------------|
| **You Cooperate** | 3, 3 (Reward)    | 0, 5 (Sucker)   |
| **You Defect**    | 5, 0 (Temptation)| 1, 1 (Punishment)|

- **Reward (R)**: 3 points each for mutual cooperation
- **Temptation (T)**: 5 points for defecting when opponent cooperates
- **Sucker (S)**: 0 points for cooperating when opponent defects
- **Punishment (P)**: 1 point each for mutual defection

## 🛠️ Technical Details

### File Structure
```
prisoner-dilemma-game/
├── index.html              # Main HTML file
├── styles.css              # CSS styling
├── blockly-custom-blocks.js # Custom Blockly blocks
├── game-engine.js          # Core game logic
├── algorithm-executor.js   # Algorithm compilation and execution
├── tournament-manager.js   # Tournament system
├── app.js                  # Main application logic
└── README.md              # This file
```

### Dependencies
- **Blockly**: Google's visual programming library
- **Modern Browser**: Supports ES6+ features

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🎯 Strategy Tips

### Effective Strategies
1. **Start Nice**: Begin with cooperation to establish trust
2. **Be Retaliatory**: Punish defection to discourage exploitation
3. **Be Forgiving**: Don't hold grudges forever
4. **Be Clear**: Make your intentions predictable

### Common Patterns
- **Tit-for-Tat**: Simple and effective
- **Tit-for-Two-Tats**: More forgiving version
- **Pavlov**: Adapts based on outcomes
- **Grudger**: Never forgives after betrayal

## 🔧 Advanced Features

### Algorithm Library
- Save your best algorithms
- Load previous algorithms
- Share algorithms with others
- Track algorithm performance over time

### Tournament Analysis
- Detailed performance metrics
- Cooperation rate analysis
- Win/loss statistics
- Performance ratings

### Customization
- Adjustable noise levels
- Configurable round counts
- Multiple tournament formats
- Detailed logging and analysis

## 🎓 Educational Value

This game is perfect for:
- **Game Theory Education**: Learn about cooperation and competition
- **Algorithm Design**: Practice logical thinking and programming
- **Strategy Development**: Understand strategic decision-making
- **Statistical Analysis**: Analyze performance data

## 🤝 Contributing

Feel free to:
- Report bugs or issues
- Suggest new features
- Add new built-in strategies
- Improve the user interface
- Enhance the documentation

## 📄 License

This project is open source and available under the MIT License.

## 🎉 Have Fun!

Enjoy creating and testing your prisoner's dilemma algorithms! Remember, the best strategies are often those that balance cooperation with self-protection.

---

*"The best way to get cooperation is to be cooperative yourself, but not a sucker."* - Robert Axelrod

