// Algorithm Executor - Converts Blockly code to executable prisoner's dilemma algorithms

class AlgorithmExecutor {
    constructor() {
        this.workspace = null;
        this.currentAlgorithm = null;
    }

    // Initialize the Blockly workspace
    initializeWorkspace() {
        const workspaceDiv = document.getElementById('blockly-workspace');
        
        // Create the workspace
        this.workspace = Blockly.inject(workspaceDiv, {
            toolbox: window.PRISONER_DILEMMA_TOOLBOX,
            grid: {
                spacing: 20,
                length: 3,
                colour: '#ccc',
                snap: true
            },
            zoom: {
                controls: true,
                wheel: true,
                startScale: 1.0,
                maxScale: 3,
                minScale: 0.3,
                scaleSpeed: 1.2
            },
            trashcan: true,
            media: 'https://unpkg.com/blockly/media/'
        });

        // Add change listener to update algorithm info
        this.workspace.addChangeListener(this.onWorkspaceChange.bind(this));

        // Add a default algorithm to get started
        this.addDefaultAlgorithm();
    }

    // Add a default algorithm to help users get started
    addDefaultAlgorithm() {
        // Create a simple tit-for-tat algorithm
        const xml = `
            <xml xmlns="https://developers.google.com/blockly/xml">
                <block type="if_then_else" id="main_condition" x="50" y="50">
                    <value name="CONDITION">
                        <block type="number_equals">
                            <value name="NUM1">
                                <block type="round_number"></block>
                            </value>
                            <value name="NUM2">
                                <block type="number_const">
                                    <field name="VALUE">1</field>
                                </block>
                            </value>
                        </block>
                    </value>
                    <statement name="THEN">
                        <block type="return_decision">
                            <value name="DECISION">
                                <block type="prisoner_decision">
                                    <field name="DECISION">COOPERATE</field>
                                </block>
                            </value>
                        </block>
                    </statement>
                    <statement name="ELSE">
                        <block type="return_decision">
                            <value name="DECISION">
                                <block type="move_equals">
                                    <value name="MOVE1">
                                        <block type="opponent_last_move"></block>
                                    </value>
                                    <field name="MOVE2">COOPERATE</field>
                                </block>
                            </value>
                        </block>
                    </statement>
                </block>
            </xml>
        `;

        const xmlDom = Blockly.Xml.textToDom(xml);
        Blockly.Xml.domToWorkspace(xmlDom, this.workspace);
        
        this.updateAlgorithmInfo();
    }

    // Handle workspace changes
    onWorkspaceChange(event) {
        if (event.type === Blockly.Events.BLOCK_CREATE ||
            event.type === Blockly.Events.BLOCK_DELETE ||
            event.type === Blockly.Events.BLOCK_CHANGE ||
            event.type === Blockly.Events.BLOCK_MOVE) {
            this.updateAlgorithmInfo();
        }
    }

    // Update algorithm information display
    updateAlgorithmInfo() {
        const blocks = this.workspace.getAllBlocks();
        const blockCount = blocks.length;
        
        // Calculate complexity score based on block types and connections
        let complexityScore = 0;
        blocks.forEach(block => {
            complexityScore += this.getBlockComplexity(block);
        });

        // Update UI
        document.getElementById('block-count').textContent = blockCount;
        document.getElementById('complexity-score').textContent = complexityScore;
    }

    // Get complexity score for a block
    getBlockComplexity(block) {
        const complexityMap = {
            'prisoner_decision': 1,
            'opponent_last_move': 2,
            'my_last_move': 2,
            'round_number': 1,
            'random_decision': 2,
            'move_equals': 3,
            'number_equals': 2,
            'number_less_than': 2,
            'number_greater_than': 2,
            'number_math': 2,
            'number_const': 1,
            'if_then_else': 5,
            'controls_if': 5,
            'return_decision': 1
        };

        return complexityMap[block.type] || 1;
    }

    // Generate JavaScript code from the workspace
    generateCode() {
        if (!this.workspace) {
            throw new Error('Workspace not initialized');
        }

        // Generate JavaScript code
        const code = Blockly.JavaScript.workspaceToCode(this.workspace);
        
        // Wrap the code in a function that takes context
        const wrappedCode = `
            function(context) {
                // Extract context variables
                const roundNumber = context.roundNumber;
                const myLastMove = context.myLastMove;
                const opponentLastMove = context.opponentLastMove;
                const history = context.history;
                
                // Generated algorithm code
                ${code}
                
                // Default return if no return statement found
                return "COOPERATE";
            }
        `;

        return wrappedCode;
    }

    // Compile algorithm to executable function
    compileAlgorithm() {
        try {
            const code = this.generateCode();
            const algorithm = eval(code);
            
            // Validate the algorithm
            const validation = this.validateAlgorithm(algorithm);
            if (!validation.valid) {
                throw new Error(validation.error);
            }

            this.currentAlgorithm = algorithm;
            return {
                success: true,
                algorithm: algorithm,
                code: code
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Validate an algorithm function
    validateAlgorithm(algorithm) {
        if (typeof algorithm !== 'function') {
            return {
                valid: false,
                error: 'Algorithm must be a function'
            };
        }

        // Test with various contexts
        const testContexts = [
            {
                roundNumber: 1,
                myLastMove: null,
                opponentLastMove: null,
                history: []
            },
            {
                roundNumber: 2,
                myLastMove: 'COOPERATE',
                opponentLastMove: 'COOPERATE',
                history: [{ round: 1, player1: 'COOPERATE', player2: 'COOPERATE' }]
            },
            {
                roundNumber: 3,
                myLastMove: 'DEFECT',
                opponentLastMove: 'COOPERATE',
                history: [
                    { round: 1, player1: 'COOPERATE', player2: 'COOPERATE' },
                    { round: 2, player1: 'DEFECT', player2: 'COOPERATE' }
                ]
            }
        ];

        for (const context of testContexts) {
            try {
                const result = algorithm(context);
                if (result !== 'COOPERATE' && result !== 'DEFECT') {
                    return {
                        valid: false,
                        error: `Algorithm returned invalid result: ${result}. Must return "COOPERATE" or "DEFECT".`
                    };
                }
            } catch (error) {
                return {
                    valid: false,
                    error: `Algorithm failed with context: ${error.message}`
                };
            }
        }

        return { valid: true, error: null };
    }

    // Save algorithm to localStorage
    saveAlgorithm(name) {
        try {
            const xml = Blockly.Xml.workspaceToDom(this.workspace);
            const xmlText = Blockly.Xml.domToText(xml);
            
            const algorithmData = {
                name: name,
                xml: xmlText,
                code: this.generateCode(),
                timestamp: Date.now(),
                blockCount: this.workspace.getAllBlocks().length
            };

            const savedAlgorithms = this.getSavedAlgorithms();
            savedAlgorithms[name] = algorithmData;
            localStorage.setItem('prisonerDilemmaAlgorithms', JSON.stringify(savedAlgorithms));

            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Load algorithm from localStorage
    loadAlgorithm(name) {
        try {
            const savedAlgorithms = this.getSavedAlgorithms();
            const algorithmData = savedAlgorithms[name];

            if (!algorithmData) {
                return { success: false, error: 'Algorithm not found' };
            }

            // Clear current workspace
            this.workspace.clear();

            // Load the XML
            const xmlDom = Blockly.Xml.textToDom(algorithmData.xml);
            Blockly.Xml.domToWorkspace(xmlDom, this.workspace);

            // Update algorithm name
            document.getElementById('algorithm-name').textContent = name;

            return { success: true, data: algorithmData };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get all saved algorithms
    getSavedAlgorithms() {
        try {
            const saved = localStorage.getItem('prisonerDilemmaAlgorithms');
            return saved ? JSON.parse(saved) : {};
        } catch (error) {
            return {};
        }
    }

    // Get list of saved algorithm names
    getSavedAlgorithmNames() {
        return Object.keys(this.getSavedAlgorithms());
    }

    // Clear the workspace
    clearWorkspace() {
        if (this.workspace) {
            this.workspace.clear();
            document.getElementById('algorithm-name').textContent = 'Untitled Algorithm';
            this.updateAlgorithmInfo();
        }
    }

    // Create a new algorithm
    newAlgorithm() {
        this.clearWorkspace();
        this.addDefaultAlgorithm();
    }

    // Export algorithm as JSON
    exportAlgorithm() {
        try {
            const xml = Blockly.Xml.workspaceToDom(this.workspace);
            const xmlText = Blockly.Xml.domToText(xml);
            
            return {
                name: document.getElementById('algorithm-name').textContent,
                xml: xmlText,
                code: this.generateCode(),
                timestamp: Date.now(),
                version: '1.0'
            };
        } catch (error) {
            throw new Error(`Export failed: ${error.message}`);
        }
    }

    // Import algorithm from JSON
    importAlgorithm(algorithmData) {
        try {
            if (!algorithmData.xml) {
                throw new Error('Invalid algorithm data: missing XML');
            }

            // Clear current workspace
            this.workspace.clear();

            // Load the XML
            const xmlDom = Blockly.Xml.textToDom(algorithmData.xml);
            Blockly.Xml.domToWorkspace(xmlDom, this.workspace);

            // Update algorithm name if provided
            if (algorithmData.name) {
                document.getElementById('algorithm-name').textContent = algorithmData.name;
            }

            this.updateAlgorithmInfo();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Get algorithm statistics
    getAlgorithmStats() {
        const blocks = this.workspace.getAllBlocks();
        const blockTypes = {};
        
        blocks.forEach(block => {
            blockTypes[block.type] = (blockTypes[block.type] || 0) + 1;
        });

        return {
            totalBlocks: blocks.length,
            blockTypes: blockTypes,
            complexity: blocks.reduce((sum, block) => sum + this.getBlockComplexity(block), 0)
        };
    }

    // Check if algorithm has a return statement
    hasReturnStatement() {
        const blocks = this.workspace.getAllBlocks();
        return blocks.some(block => block.type === 'return_decision');
    }

    // Get algorithm description based on blocks used
    generateAlgorithmDescription() {
        const stats = this.getAlgorithmStats();
        const descriptions = [];

        if (stats.blockTypes['if_then_else'] || stats.blockTypes['controls_if']) {
            descriptions.push('Uses conditional logic');
        }
        
        if (stats.blockTypes['opponent_last_move']) {
            descriptions.push('Considers opponent behavior');
        }
        
        if (stats.blockTypes['my_last_move']) {
            descriptions.push('Tracks own history');
        }
        
        if (stats.blockTypes['round_number']) {
            descriptions.push('Time-aware strategy');
        }
        
        if (stats.blockTypes['random_decision']) {
            descriptions.push('Includes randomness');
        }

        if (descriptions.length === 0) {
            return 'Simple strategy';
        }

        return descriptions.join(', ');
    }
}

// Export for use in main application
window.AlgorithmExecutor = AlgorithmExecutor;

