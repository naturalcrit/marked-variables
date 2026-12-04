import { marked as Markdown } from 'marked';
import { markedVariables, setMarkedVariable, setMarkedVariablePage }  from 'marked-variables';
import dedent from 'dedent-tabs';

// Adding `.failing()` method to `describe` or `it` will make failing tests "pass" as long as they continue to fail.
// Remove the `.failing()` method once you have fixed the issue.

// Marked.js adds line returns after closing tags on some default tokens.
// This removes those line returns for comparison sake.
String.prototype.trimReturns = function() {
	return this.replace(/\r?\n|\r/g, '').trim();
};

const renderAllPages = function(pages) {
	const outputs = [];
	pages.forEach((page, index)=>{
		setMarkedVariablePage(index);
		const output = Markdown(page);
		outputs.push(output);
	});

	return outputs;
};

beforeEach(()=>{
	Markdown.setOptions(Markdown.getDefaults());
	Markdown.use(markedVariables());
});

describe('Block-level variables', ()=>{
	it('Handles variable assignment and recall with simple text', function() {
		const source = dedent`
			[var]: string

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignment and recall with simple text ending in whitespace', function() {
		const source = dedent`
			[var]: string with two spaces after   

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignment and recall with simple text starting with no whitespace', function() {
		const source = dedent`
			[var]:string

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignment and recall with simple text on next line with starting whitespace', function() {
		const source = dedent`
			[var]:
			   string
			
			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignment and recall with multiline string', function() {
		const source = dedent`
			[var]: string
			across multiple
			lines

			$[var]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignment and recall with tables', function() {
		const source = dedent`
			[var]:
			##### Title
			| H1 | H2 | 
			|:---|:--:|
			| A  | B  |
			| C  | D  |
			
			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles multiple adjacent one-line variable assignments and recall with simple text', function() {
		const source = dedent`
			[var1]: string1
			[var2]: string2
			![var3]: string3
			$[var4]: string4

			$[var1]
			$[var2]
			$[var3]
			$[var4]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles multiple adjacent multi-line variable assignments and recall with simple text', function() {
		const source = dedent`
			[var1]: string1
			continue
			[var2]: string2 continue
			![var3]:
			string3
			continue
			$[var4]: string4
			continue
			and continue

			Normal text

			$[var1]
			$[var2]
			$[var3]
			$[var4]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable assignments interrupted by whitespace-only lines', function() {
		const source = dedent`
			[var1]: next line contains two spaces
			  
			$[var1]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Hoists undefined variables', function() {
		const source = dedent`
			$[var]

			[var]: string`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Hoists last instance of variable', function() {
		const source = dedent`
			$[var]

			[var]: string

			[var]: new string`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles complex hoisting', function() {
		const source = dedent`
			$[titleAndName]: $[title] $[fullName]

			$[title]: Mr.

			$[fullName]: $[firstName] $[lastName]

			[firstName]: Bob

			Welcome, $[titleAndName]!

			[lastName]: Jacob

			[lastName]: $[lastName]son`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Displays unparsed variable if not defined : block', function() {
		const source = dedent`$[var]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Displays unparsed variable if not defined : inline', function() {
		const source = dedent`Hello $[var]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable reassignment', function() {
		const source = dedent`
			[var]: one

			$[var]

			[var]: two

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable reassignment with hoisting', function() {
		const source = dedent`
			$[var]
		
			[var]: one

			$[var]

			[var]: two

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores undefined variables that can\'t be hoisted', function() {
		const source = dedent`
			$[var](My name is $[first] $[last])

			$[last]: Jones`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores assignment syntax ([var] + colon) that is not at the line start', function() {
		const source = dedent`
			[Hello]:Original value

			### $[Hello]:This is not a valid assignment

			$[Hello]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores variable names with square brackets', function() {
		const source = dedent`
			[var1]]: string

			[var2[]: string

			$[var1]]
			$[var2[]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Allows variable names with escaped square brackets', function() {
		const source = dedent`
			[var1\]]: string

			[var2\[]: string

			$[var1\]]
			$[var2\[]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores all-whitespace variable names', function() {
		const source = dedent`
			[]: empty
			[ ]: space
			[	]: tab
			[ 	 ]: space tab space
			[    ]: 4 spaces

			[]
			[ ]
			[	]
			[ 	 ]
			[    ]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Inline-level variables', ()=>{
	it('Handles variable assignment and recall with simple text', function() {
		const source = dedent`
			$[var](string)

			$[var]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Hoists undefined variables when possible', function() {
		const source = dedent`
			$[var](My name is $[name] Jones)

			[name]: Bob`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Hoists last instance of variable', function() {
		const source = dedent`
			$[var](My name is $[name] Jones)

			$[name](Bob)

			[name]: Bill`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Only captures nested parens if balanced', function() {
		const source = dedent`
			$[var1](A variable (with nested parens) inside)

			$[var1]

			$[var2](A variable ) with unbalanced parens)

			$[var2]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Math', ()=>{
	it('Handles simple math using numbers only', function() {
		const source = dedent`
			$[1 + 3 * 5 - (1 / 4)]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles round function', function() {
		const source = dedent`
			$[round(1/4)]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles floor function', function() {
		const source = dedent`
			$[floor(0.6)]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles ceil function', function() {
		const source = dedent`
			$[ceil(0.2)]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles nested functions', function() {
		const source = dedent`
			$[ceil(floor(round(0.6)))]`;
		const rendered = Markdown(source).replace(/\s/g, ' ').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles simple math with variables', function() {
		const source = dedent`
			$[num1]: 5

			$[num2]: 4

			Answer is $[answer]($[1 + 3 * num1 - (1 / num2)]).`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable incrementing', function() {
		const source = dedent`
			$[num1]: 5

			Increment num1 to get $[num1]($[num1 + 1]) and again to $[num1]($[num1 + 1]).`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Code blocks', ()=>{
	it('Ignores all variables in fenced code blocks', function() {
		const source = dedent`
			\`\`\`
			[var]: string

			$[var]

			$[var](new string)
			\`\`\``;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores all variables in indented code blocks', function() {
		const source = dedent`
			test

			    [var]: string

			    $[var]

			    $[var](new string)`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Ignores all variables in inline code blocks', function() {
		const source = '[var](Hello) `[link](url)`. This `[var] does not work`';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Normal Links and Images', ()=>{
	it('Renders normal images', function() {
		const source = '![alt text](url)';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Renders normal images with a title', function() {
		const source = 'An image ![alt text](url "and title")!';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Applies curly injectors to images', function() {
		const source = '![alt text](url){width:100px}';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Renders normal links', function() {
		const source = 'A Link to my [website](url)!';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Renders normal links with a title', function() {
		const source = 'A Link to my [website](url "and title")!';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Cross-page variables', ()=>{
	it('Handles variable assignment and recall across pages', function() {
		const source0 = '[var]: string';
		const source1 = '$[var]';
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable reassignment and recall across pages', function() {
		const source0 = '[var]: string\n\n$[var]\n\n[var]: updated string\n\n$[var]';
		const source1 = '$[var]';
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable composition and recall across pages', function() {
		const source0 = '[name]: John\n\n$[name]\n\n[fullName]: $[name] Doe\n\n$[fullName]';
		const source1 = '$[fullName]';
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable reassignment with composition and recall across pages', function() {
		const source0 = '[name]: John\n\n$[name]\n\n[name]: $[name] Doe\n\n$[name]';
		const source1 = '$[name]';
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles variable reassignment with self-composition and recall across pages', function() {
		const source0 = '[var]: 5\n\n$[var]\n\n[var]: $[var + 1]\n\n$[var]';
		const source1 = '$[var]';
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles hoisting across pages', function() {
		const source0 = '$[var]';
		const source1 = '[var]: string';
		renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles nested hoisting across pages', function() {
		const source0 = '$[var1]';
		const source1 = '[var1]: Nissan $[var2]';
		const source2 = '[var2]: Rogue';
		renderAllPages([source0, source1, source2]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1, source2]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Uses last value for nested hoisting across pages', function() {
		debugger;
		const source0 = '$[var1]';
		const source1 = '[var1]: Nissan $[var2]';
		const source2 = '[var2]: Rogue';
		const source3 = '[var2]: Pathfinder';
		renderAllPages([source0, source1, source2, source3]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1, source2, source3]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Updates nested hoisting entries across pages', function() {
		debugger;
		const source0 = '$[var1]';
		const source1 = '[var1]: Nissan $[var2]';
		const source2 = '[var2]: Rogue';
		const source3 = '[var2]: Pathfinder';
		const source1b = '[var1]: This is my $[var2]';
		renderAllPages([source0, source1, source2, source3]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		setMarkedVariablePage(1);
		Markdown(source1b).trimReturns();
		setMarkedVariablePage(0);
		const rendered = Markdown(source0).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handles reassignment and hoisting across pages', function() {
		const source0 = '$[var]\n\n[var]: one\n\n$[var]';
		const source1 = '[var]: two\n\n$[var]';
		renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Page numbering across pages : default', function() {
		const source0 = '$[HB_pageNumber]\n\n';
		const source1 = '$[HB_pageNumber]\n\n';
		renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Page numbering across pages : custom page number (Number)', function() {
		const source0 = '[HB_pageNumber]:100\n\n$[HB_pageNumber]\n\n';
		const source1 = '$[HB_pageNumber]\n\n';
		renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Page numbering across pages : custom page number (NaN)', function() {
		const source0 = '[HB_pageNumber]:a\n\n$[HB_pageNumber]\n\n';
		const source1 = '$[HB_pageNumber]\n\n';
		renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();	// Requires one full render of document before hoisting is picked up
		const rendered = renderAllPages([source0, source1]).join('\n\\page\n').trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Math function parameter handling', ()=>{
	it('allows variables in single-parameter functions', function() {
		const source = '[var]:4.1\n\n$[floor(var)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
	it('allows one variable and a number in two-parameter functions', function() {
		const source = '[var]:4\n\n$[min(1,var)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
	it('allows two variables in two-parameter functions', function() {
		const source = '[var1]:4\n\n[var2]:8\n\n$[min(var1,var2)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Variable names that are subsets of other names', ()=>{
	it('do not conflict with function names', function() {
		const source = '[a]: -1\n\n$[abs(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('do not conflict with other variable names', function() {
		const source = '[ab]: 2\n\n[aba]: 8\n\n[ba]: 4\n\n$[ab + aba + ba]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Multiple variable names at once', ()=>{
	it('output multiple variables at once', function() {
		const source = '[ab]: first\n\n[cd]: second\n\n$[ab cd ef]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Regression Tests', ()=>{
	it('Don\'t Eat all the parentheticals!', function() {
		const source = '\n|  title 1  | title 2 | title 3 | title 4|\n|-----------|---------|---------|--------|\n|[foo](bar) |  Ipsum  |    )    |   )    |\n';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handle Extra spaces in image alt-text 1', function() {
		const source = '![ where is my image??](http://i.imgur.com/hMna6G0.png)';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handle Extra spaces in image alt-text 2', function() {
		const source = '![where  is my image??](http://i.imgur.com/hMna6G0.png)';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handle Extra spaces in image alt-text 3', function() {
		const source = '![where is my image?? ](http://i.imgur.com/hMna6G0.png)';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Handle Extra spaces in image alt-text 4', function() {
		const source = '![where is my image??](http://i.imgur.com/hMna6G0.png){height=20%,width=20%}';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('Custom Math Function Tests', ()=>{
	it('Sign Test', function() {
		const source = '[a]: 13\n\n[b]: -11\n\nPositive: $[sign(a)]\n\nNegative: $[sign(b)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Signed Test', function() {
		const source = '[a]: 13\n\n[b]: -11\n\nPositive: $[signed(a)]\n\nNegative: $[signed(b)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Roman Numerals Test', function() {
		const source = '[a]: 18\n\nRoman Numeral: $[toRomans(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Roman Numerals Test - Uppercase', function() {
		const source = '[a]: 18\n\nRoman Numeral: $[toRomansUpper(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Roman Numerals Test - Lowercase', function() {
		const source = '[a]: 18\n\nRoman Numeral: $[toRomansLower(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Characters Test', function() {
		const source = '[a]: 18\n\n[b]: 39\n\nCharacters: $[toChar(a)] $[toChar(b)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Characters Test - Uppercase', function() {
		const source = '[a]: 18\n\n[b]: 39\n\nCharacters: $[toCharUpper(a)] $[toCharUpper(b)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Characters Test - Lowercase', function() {
		const source = '[a]: 18\n\n[b]: 39\n\nCharacters: $[toCharLower(a)] $[toCharLower(b)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Words Test', function() {
		const source = '[a]: 80085\n\nWords: $[toWords(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Words Test - Uppercase', function() {
		const source = '[a]: 80085\n\nWords: $[toWordsUpper(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Words Test - Lowercase', function() {
		const source = '[a]: 80085\n\nWords: $[toWordsLower(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Number to Words Test - Capitalized', function() {
		const source = '[a]: 80085\n\nWords: $[toWordsCaps(a)]';
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});

describe('External Variable Injection', ()=>{
	it('Supports strings', function() {
		setMarkedVariable('externalVar', 'Hello from outside!');
		const source = `From outside: $[externalVar]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Supports strings as links', function() {
		setMarkedVariable('externalVar', 'Hello');
		const source = `From outside: [externalVar]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Supports numbers', function() {
		setMarkedVariable('externalVar', Number(42));
		const source = `From outside: $[externalVar]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});

	it('Supports numbers as links', function() {
		setMarkedVariable('externalVar', Number(42));
		const source = `From outside: [externalVar]`;
		const rendered = Markdown(source).trimReturns();
		expect(rendered).toMatchSnapshot();
	});
});