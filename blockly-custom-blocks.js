// Custom Blockly blocks for Prisoner's Dilemma Algorithm Designer

// Define custom blocks
Blockly.Blocks['prisoner_decision'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Decision")
            .appendField(new Blockly.FieldDropdown([
                ["Cooperate", "COOPERATE"],
                ["Defect", "DEFECT"]
            ]), "DECISION");
        this.setOutput(true, "Decision");
        this.setColour(160);
        this.setTooltip("Choose to cooperate or defect");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['opponent_last_move'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Opponent's Last Move");
        this.setOutput(true, "Move");
        this.setColour(210);
        this.setTooltip("Get what the opponent did in the last round");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['my_last_move'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("My Last Move");
        this.setOutput(true, "Move");
        this.setColour(210);
        this.setTooltip("Get what I did in the last round");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['round_number'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Round Number");
        this.setOutput(true, "Number");
        this.setColour(230);
        this.setTooltip("Get the current round number");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['random_decision'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Random Decision");
        this.setOutput(true, "Decision");
        this.setColour(160);
        this.setTooltip("Make a random decision (50/50 chance)");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['move_equals'] = {
    init: function() {
        this.appendValueInput("MOVE1")
            .setCheck("Move")
            .appendField("Move");
        this.appendDummyInput()
            .appendField("equals")
            .appendField(new Blockly.FieldDropdown([
                ["Cooperate", "COOPERATE"],
                ["Defect", "DEFECT"]
            ]), "MOVE2");
        this.setInputsInline(true);
        this.setOutput(true, "Boolean");
        this.setColour(120);
        this.setTooltip("Check if a move equals cooperate or defect");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['number_equals'] = {
    init: function() {
        this.appendValueInput("NUM1")
            .setCheck("Number")
            .appendField("Number");
        this.appendValueInput("NUM2")
            .setCheck("Number")
            .appendField("equals");
        this.setInputsInline(true);
        this.setOutput(true, "Boolean");
        this.setColour(120);
        this.setTooltip("Check if two numbers are equal");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['number_less_than'] = {
    init: function() {
        this.appendValueInput("NUM1")
            .setCheck("Number")
            .appendField("Number");
        this.appendValueInput("NUM2")
            .setCheck("Number")
            .appendField("less than");
        this.setInputsInline(true);
        this.setOutput(true, "Boolean");
        this.setColour(120);
        this.setTooltip("Check if first number is less than second");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['number_greater_than'] = {
    init: function() {
        this.appendValueInput("NUM1")
            .setCheck("Number")
            .appendField("Number");
        this.appendValueInput("NUM2")
            .setCheck("Number")
            .appendField("greater than");
        this.setInputsInline(true);
        this.setOutput(true, "Boolean");
        this.setColour(120);
        this.setTooltip("Check if first number is greater than second");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['number_math'] = {
    init: function() {
        this.appendValueInput("NUM1")
            .setCheck("Number");
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([
                ["+", "ADD"],
                ["-", "MINUS"],
                ["×", "MULTIPLY"],
                ["÷", "DIVIDE"]
            ]), "OP");
        this.appendValueInput("NUM2")
            .setCheck("Number");
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setColour(230);
        this.setTooltip("Perform mathematical operations");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['number_const'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Number")
            .appendField(new Blockly.FieldNumber(0), "VALUE");
        this.setOutput(true, "Number");
        this.setColour(230);
        this.setTooltip("A constant number value");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['if_then_else'] = {
    init: function() {
        this.appendValueInput("CONDITION")
            .setCheck("Boolean")
            .appendField("if");
        this.appendStatementInput("THEN")
            .appendField("then");
        this.appendStatementInput("ELSE")
            .appendField("else");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(120);
        this.setTooltip("If-then-else conditional statement");
        this.setHelpUrl("");
    }
};

Blockly.Blocks['return_decision'] = {
    init: function() {
        this.appendValueInput("DECISION")
            .setCheck("Decision")
            .appendField("return");
        this.setPreviousStatement(true, null);
        this.setColour(160);
        this.setTooltip("Return a decision (this ends the algorithm)");
        this.setHelpUrl("");
    }
};

// Generator functions for JavaScript code generation
Blockly.JavaScript['prisoner_decision'] = function(block) {
    const decision = block.getFieldValue('DECISION');
    return [`"${decision}"`, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['opponent_last_move'] = function(block) {
    return ['opponentLastMove', Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['my_last_move'] = function(block) {
    return ['myLastMove', Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['round_number'] = function(block) {
    return ['roundNumber', Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['random_decision'] = function(block) {
    return ['Math.random() < 0.5 ? "COOPERATE" : "DEFECT"', Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['move_equals'] = function(block) {
    const move1 = Blockly.JavaScript.valueToCode(block, 'MOVE1', Blockly.JavaScript.ORDER_EQUALITY) || 'null';
    const move2 = block.getFieldValue('MOVE2');
    return [`${move1} === "${move2}"`, Blockly.JavaScript.ORDER_EQUALITY];
};

Blockly.JavaScript['number_equals'] = function(block) {
    const num1 = Blockly.JavaScript.valueToCode(block, 'NUM1', Blockly.JavaScript.ORDER_EQUALITY) || '0';
    const num2 = Blockly.JavaScript.valueToCode(block, 'NUM2', Blockly.JavaScript.ORDER_EQUALITY) || '0';
    return [`${num1} === ${num2}`, Blockly.JavaScript.ORDER_EQUALITY];
};

Blockly.JavaScript['number_less_than'] = function(block) {
    const num1 = Blockly.JavaScript.valueToCode(block, 'NUM1', Blockly.JavaScript.ORDER_RELATIONAL) || '0';
    const num2 = Blockly.JavaScript.valueToCode(block, 'NUM2', Blockly.JavaScript.ORDER_RELATIONAL) || '0';
    return [`${num1} < ${num2}`, Blockly.JavaScript.ORDER_RELATIONAL];
};

Blockly.JavaScript['number_greater_than'] = function(block) {
    const num1 = Blockly.JavaScript.valueToCode(block, 'NUM1', Blockly.JavaScript.ORDER_RELATIONAL) || '0';
    const num2 = Blockly.JavaScript.valueToCode(block, 'NUM2', Blockly.JavaScript.ORDER_RELATIONAL) || '0';
    return [`${num1} > ${num2}`, Blockly.JavaScript.ORDER_RELATIONAL];
};

Blockly.JavaScript['number_math'] = function(block) {
    const num1 = Blockly.JavaScript.valueToCode(block, 'NUM1', Blockly.JavaScript.ORDER_ADDITION) || '0';
    const num2 = Blockly.JavaScript.valueToCode(block, 'NUM2', Blockly.JavaScript.ORDER_ADDITION) || '0';
    const op = block.getFieldValue('OP');
    
    let code;
    switch (op) {
        case 'ADD':
            code = `${num1} + ${num2}`;
            break;
        case 'MINUS':
            code = `${num1} - ${num2}`;
            break;
        case 'MULTIPLY':
            code = `${num1} * ${num2}`;
            break;
        case 'DIVIDE':
            code = `${num1} / ${num2}`;
            break;
        default:
            code = '0';
    }
    
    return [code, Blockly.JavaScript.ORDER_ADDITION];
};

Blockly.JavaScript['number_const'] = function(block) {
    const value = block.getFieldValue('VALUE');
    return [value, Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['if_then_else'] = function(block) {
    const condition = Blockly.JavaScript.valueToCode(block, 'CONDITION', Blockly.JavaScript.ORDER_NONE) || 'false';
    const thenCode = Blockly.JavaScript.statementToCode(block, 'THEN');
    const elseCode = Blockly.JavaScript.statementToCode(block, 'ELSE');
    
    let code = `if (${condition}) {\n${thenCode}}`;
    if (elseCode) {
        code += ` else {\n${elseCode}}`;
    }
    
    return code + '\n';
};

Blockly.JavaScript['return_decision'] = function(block) {
    const decision = Blockly.JavaScript.valueToCode(block, 'DECISION', Blockly.JavaScript.ORDER_NONE) || '"COOPERATE"';
    return `return ${decision};\n`;
};

// Custom toolbox for Prisoner's Dilemma
const PRISONER_DILEMMA_TOOLBOX = {
    "kind": "categoryToolbox",
    "contents": [
        {
            "kind": "category",
            "name": "Decisions",
            "colour": "160",
            "contents": [
                {
                    "kind": "block",
                    "type": "prisoner_decision"
                },
                {
                    "kind": "block",
                    "type": "random_decision"
                },
                {
                    "kind": "block",
                    "type": "return_decision"
                }
            ]
        },
        {
            "kind": "category",
            "name": "Game State",
            "colour": "210",
            "contents": [
                {
                    "kind": "block",
                    "type": "opponent_last_move"
                },
                {
                    "kind": "block",
                    "type": "my_last_move"
                },
                {
                    "kind": "block",
                    "type": "round_number"
                }
            ]
        },
        {
            "kind": "category",
            "name": "Logic",
            "colour": "120",
            "contents": [
                {
                    "kind": "block",
                    "type": "controls_if"
                },
                {
                    "kind": "block",
                    "type": "if_then_else"
                },
                {
                    "kind": "block",
                    "type": "move_equals"
                },
                {
                    "kind": "block",
                    "type": "number_equals"
                },
                {
                    "kind": "block",
                    "type": "number_less_than"
                },
                {
                    "kind": "block",
                    "type": "number_greater_than"
                }
            ]
        },
        {
            "kind": "category",
            "name": "Math",
            "colour": "230",
            "contents": [
                {
                    "kind": "block",
                    "type": "number_math"
                },
                {
                    "kind": "block",
                    "type": "number_const"
                }
            ]
        }
    ]
};

// Export for use in main application
window.PRISONER_DILEMMA_TOOLBOX = PRISONER_DILEMMA_TOOLBOX;

