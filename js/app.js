document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const algorithmSelect = document.getElementById('algorithm-select');
    const arraySizeInput = document.getElementById('array-size');
    const speedInput = document.getElementById('speed');
    const generateBtn = document.getElementById('generate-btn');
    const startBtn = document.getElementById('start-btn');
    
    const infoTitle = document.getElementById('info-title');
    const infoDesc = document.getElementById('info-desc');
    const timeWorst = document.getElementById('time-worst');
    const timeBest = document.getElementById('time-best');
    const spaceComplexity = document.getElementById('space-complexity');
    
    // Algorithm Information Dictionary
    const algoInfo = {
        'bubble': {
            title: 'Bubble Sort',
            desc: 'A simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
            worst: 'O(n²)',
            best: 'O(n)',
            space: 'O(1)'
        },
        'selection': {
            title: 'Selection Sort',
            desc: 'Sorts an array by repeatedly finding the minimum element from unsorted part and putting it at the beginning.',
            worst: 'O(n²)',
            best: 'O(n²)',
            space: 'O(1)'
        },
        'insertion': {
            title: 'Insertion Sort',
            desc: 'Builds the final sorted array one item at a time. It is much less efficient on large lists than more advanced algorithms such as quicksort, heapsort, or merge sort.',
            worst: 'O(n²)',
            best: 'O(n)',
            space: 'O(1)'
        },
        'merge': {
            title: 'Merge Sort',
            desc: 'An efficient, general-purpose, comparison-based sorting algorithm. Most implementations produce a stable sort, which means that the order of equal elements is the same in the input and output.',
            worst: 'O(n log n)',
            best: 'O(n log n)',
            space: 'O(n)'
        },
        'quick': {
            title: 'Quick Sort',
            desc: 'An efficient sorting algorithm. When implemented well, it can be about two or three times faster than its main competitors, merge sort and heapsort.',
            worst: 'O(n²)',
            best: 'O(n log n)',
            space: 'O(log n)'
        }
    };

    // Update Info Panel
    function updateInfoPanel() {
        const selected = algorithmSelect.value;
        const info = algoInfo[selected];
        
        infoTitle.textContent = info.title;
        infoDesc.textContent = info.desc;
        timeWorst.textContent = info.worst;
        timeBest.textContent = info.best;
        spaceComplexity.textContent = info.space;
    }

    // Event Listeners for UI
    algorithmSelect.addEventListener('change', updateInfoPanel);

    // View Switching Logic
    const navLinks = document.querySelectorAll('.nav-links a');
    const canvases = document.querySelectorAll('.canvas');
    const viewControls = document.querySelectorAll('.view-controls');
    const viewTitle = document.getElementById('current-view-title');

    const viewTitles = {
        'sorting': 'Sorting Algorithms',
        'pathfinding': 'Pathfinding Algorithms',
        'trees': 'Tree Algorithms'
    };

    let currentView = 'sorting';

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = e.currentTarget.getAttribute('data-view');
            if (view === currentView) return;

            // Update Nav Active State
            document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
            e.currentTarget.parentElement.classList.add('active');

            // Update Canvas
            canvases.forEach(c => c.classList.remove('active'));
            document.getElementById(`${view}-canvas`).classList.add('active');

            // Update Controls
            viewControls.forEach(c => c.classList.remove('active-controls'));
            document.getElementById(`${view}-controls`).classList.add('active-controls');

            // Update Title
            viewTitle.textContent = viewTitles[view];

            currentView = view;
        });
    });

    // Initialize Sorting Controller
    if (window.SorterView) {
        const sorter = new SorterView(
            'sorting-canvas', 
            arraySizeInput, 
            speedInput,
            algorithmSelect
        );

        generateBtn.addEventListener('click', () => {
            if (sorter.isSorting) return;
            sorter.generateArray();
        });

        startBtn.addEventListener('click', () => {
            if (sorter.isSorting) return;
            
            // Disable UI during sort
            startBtn.disabled = true;
            generateBtn.disabled = true;
            algorithmSelect.disabled = true;
            arraySizeInput.disabled = true;
            
            startBtn.textContent = 'Sorting...';

            sorter.sort().then(() => {
                // Re-enable UI after sort
                startBtn.disabled = false;
                generateBtn.disabled = false;
                algorithmSelect.disabled = false;
                arraySizeInput.disabled = false;
                startBtn.textContent = 'Start Visualization';
            });
        });

        // Generate initial array
        sorter.generateArray();
    }

    // Initialize Pathfinding Controller
    if (window.Pathfinder) {
        const pfAlgoSelect = document.getElementById('pf-algorithm-select');
        const pfClearBoardBtn = document.getElementById('pf-clear-board');
        const pfClearPathBtn = document.getElementById('pf-clear-path');
        const pfStartBtn = document.getElementById('pf-start-btn');

        const pathfinder = new Pathfinder(
            'pathfinding-canvas',
            pfAlgoSelect
        );

        pfClearBoardBtn.addEventListener('click', () => {
            if (pathfinder.isRunning) return;
            pathfinder.initBoard();
        });

        pfClearPathBtn.addEventListener('click', () => {
            if (pathfinder.isRunning) return;
            pathfinder.clearPath();
        });

        pfStartBtn.addEventListener('click', () => {
            if (pathfinder.isRunning) return;
            
            pfStartBtn.disabled = true;
            pfClearBoardBtn.disabled = true;
            pfClearPathBtn.disabled = true;
            pfAlgoSelect.disabled = true;
            
            pfStartBtn.textContent = 'Finding...';

            pathfinder.start().then(() => {
                pfStartBtn.disabled = false;
                pfClearBoardBtn.disabled = false;
                pfClearPathBtn.disabled = false;
                pfAlgoSelect.disabled = false;
                pfStartBtn.textContent = 'Find Path';
            });
        });
    }

    // Initialize Tree Controller
    if (window.TreeVisualizer) {
        const treeAlgoSelect = document.getElementById('tree-algorithm-select');
        const treeValInput = document.getElementById('tree-node-val');
        const treeInsertBtn = document.getElementById('tree-insert-btn');
        const treeClearBtn = document.getElementById('tree-clear-btn');
        const treeStartBtn = document.getElementById('tree-start-btn');

        const treeVis = new TreeVisualizer('tree-svg', 'tree-nodes-container', treeAlgoSelect, treeValInput);

        treeInsertBtn.addEventListener('click', () => treeVis.insertNode());
        
        treeClearBtn.addEventListener('click', () => {
            if (!treeVis.isRunning) treeVis.clearTree();
        });

        treeStartBtn.addEventListener('click', () => {
             if (treeVis.isRunning || !treeVis.root) return;
             
             treeInsertBtn.disabled = true;
             treeClearBtn.disabled = true;
             treeStartBtn.disabled = true;
             treeAlgoSelect.disabled = true;
             
             treeStartBtn.textContent = 'Traversing...';

             treeVis.startTraversal().then(() => {
                 treeInsertBtn.disabled = false;
                 treeClearBtn.disabled = false;
                 treeStartBtn.disabled = false;
                 treeAlgoSelect.disabled = false;
                 treeStartBtn.textContent = 'Start Traversal';
             });
        });

        // Initialize with default root
        treeVis.valInput.value = 50;
        treeVis.insertNode();
    }
});
