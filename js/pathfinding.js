class Pathfinder {
    constructor(containerId, algoSelect) {
        this.container = document.getElementById(containerId);
        this.algoSelect = algoSelect;
        this.rows = 21;
        this.cols = 41; // odd numbers look better for centering
        this.grid = [];
        this.startNode = { row: 10, col: 8 };
        this.targetNode = { row: 10, col: 32 };
        this.isRunning = false;
        this.isMousePressed = false;
        this.drawingMode = 'wall'; // can be 'wall', 'start', 'target', 'erase'
        
        this.initBoard();
    }

    initBoard() {
        this.grid = [];
        this.container.innerHTML = '';
        
        const gridElement = document.createElement('div');
        gridElement.className = 'grid';
        gridElement.addEventListener('mousedown', () => this.isMousePressed = true);
        gridElement.addEventListener('mouseup', () => this.isMousePressed = false);
        gridElement.addEventListener('mouseleave', () => this.isMousePressed = false);
        
        for (let r = 0; r < this.rows; r++) {
            const rowElement = document.createElement('div');
            rowElement.className = 'grid-row';
            const currentRow = [];
            
            for (let c = 0; c < this.cols; c++) {
                const nodeElement = document.createElement('div');
                nodeElement.className = 'node';
                nodeElement.id = `node-${r}-${c}`;
                
                if (r === this.startNode.row && c === this.startNode.col) {
                    nodeElement.classList.add('node-start');
                } else if (r === this.targetNode.row && c === this.targetNode.col) {
                    nodeElement.classList.add('node-target');
                }
                
                nodeElement.addEventListener('mousedown', () => this.handleNodeClick(r, c));
                nodeElement.addEventListener('mouseenter', () => this.handleNodeDrag(r, c));
                
                rowElement.appendChild(nodeElement);
                currentRow.push({
                    row: r,
                    col: c,
                    isStart: r === this.startNode.row && c === this.startNode.col,
                    isTarget: r === this.targetNode.row && c === this.targetNode.col,
                    isWall: false,
                    isVisited: false,
                    distance: Infinity,
                    previousNode: null,
                    f: Infinity,
                    g: Infinity,
                    h: 0
                });
            }
            gridElement.appendChild(rowElement);
            this.grid.push(currentRow);
        }
        
        this.container.appendChild(gridElement);
    }

    clearPath() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const node = this.grid[r][c];
                node.isVisited = false;
                node.distance = Infinity;
                node.previousNode = null;
                node.f = Infinity;
                node.g = Infinity;
                node.h = 0;
                
                const el = document.getElementById(`node-${r}-${c}`);
                el.classList.remove('node-visited', 'node-path');
            }
        }
    }

    handleNodeClick(row, col) {
        if (this.isRunning) return;
        const node = this.grid[row][col];
        if (node.isStart || node.isTarget) return;
        
        node.isWall = !node.isWall;
        const el = document.getElementById(`node-${row}-${col}`);
        if (node.isWall) el.classList.add('node-wall');
        else el.classList.remove('node-wall');
    }

    handleNodeDrag(row, col) {
        if (!this.isMousePressed || this.isRunning) return;
        const node = this.grid[row][col];
        if (node.isStart || node.isTarget) return;
        
        if (!node.isWall) {
            node.isWall = true;
            document.getElementById(`node-${row}-${col}`).classList.add('node-wall');
        }
    }

    async sleep(ms = 10) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getNeighbors(node) {
        const neighbors = [];
        const {row, col} = node;
        if (row > 0) neighbors.push(this.grid[row - 1][col]);
        if (row < this.rows - 1) neighbors.push(this.grid[row + 1][col]);
        if (col > 0) neighbors.push(this.grid[row][col - 1]);
        if (col < this.cols - 1) neighbors.push(this.grid[row][col + 1]);
        return neighbors.filter(n => !n.isVisited && !n.isWall);
    }

    async animatePath(targetNode) {
        const path = [];
        let curr = targetNode;
        while (curr !== null) {
            path.unshift(curr);
            curr = curr.previousNode;
        }
        
        for (let i = 0; i < path.length; i++) {
            const node = path[i];
            if (!node.isStart && !node.isTarget) {
                document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-path');
                await this.sleep(20);
            }
        }
    }

    async start() {
        this.isRunning = true;
        this.clearPath();
        const algo = this.algoSelect.value;
        const startNode = this.grid[this.startNode.row][this.startNode.col];
        const targetNode = this.grid[this.targetNode.row][this.targetNode.col];
        
        try {
            switch(algo) {
                case 'dijkstra': await this.dijkstra(startNode, targetNode); break;
                case 'bfs': await this.bfs(startNode, targetNode); break;
                case 'dfs': await this.dfs(startNode, targetNode); break;
                case 'astar': await this.astar(startNode, targetNode); break;
            }
        } catch(e) { console.error(e); }
        
        this.isRunning = false;
    }

    async dijkstra(startNode, targetNode) {
        startNode.distance = 0;
        const unvisited = [];
        for (const row of this.grid) for (const node of row) unvisited.push(node);
        
        while (unvisited.length) {
            unvisited.sort((a, b) => a.distance - b.distance);
            const closest = unvisited.shift();
            
            if (closest.isWall) continue;
            if (closest.distance === Infinity) return; // trapped
            
            closest.isVisited = true;
            if (!closest.isStart && !closest.isTarget) {
                document.getElementById(`node-${closest.row}-${closest.col}`).classList.add('node-visited');
                await this.sleep(5);
            }
            
            if (closest === targetNode) {
                await this.animatePath(targetNode);
                return;
            }
            
            for (const neighbor of this.getNeighbors(closest)) {
                if (closest.distance + 1 < neighbor.distance) {
                    neighbor.distance = closest.distance + 1;
                    neighbor.previousNode = closest;
                }
            }
        }
    }

    async bfs(startNode, targetNode) {
        const queue = [startNode];
        startNode.isVisited = true;
        
        while (queue.length) {
            const curr = queue.shift();
            
            if (!curr.isStart && !curr.isTarget) {
                document.getElementById(`node-${curr.row}-${curr.col}`).classList.add('node-visited');
                await this.sleep(5);
            }
            
            if (curr === targetNode) {
                await this.animatePath(targetNode);
                return;
            }
            
            for (const neighbor of this.getNeighbors(curr)) {
                neighbor.isVisited = true;
                neighbor.previousNode = curr;
                queue.push(neighbor);
            }
        }
    }

    async dfs(startNode, targetNode) {
        const stack = [startNode];
        
        while (stack.length) {
            const curr = stack.pop();
            if (curr.isVisited) continue;
            curr.isVisited = true;
            
            if (!curr.isStart && !curr.isTarget) {
                document.getElementById(`node-${curr.row}-${curr.col}`).classList.add('node-visited');
                await this.sleep(15); // slower so it's visible
            }
            
            if (curr === targetNode) {
                await this.animatePath(targetNode);
                return;
            }
            
            const neighbors = this.getNeighbors(curr);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited) {
                    neighbor.previousNode = curr;
                    stack.push(neighbor);
                }
            }
        }
    }

    heuristic(nodeA, nodeB) {
        // Manhattan distance
        return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
    }

    async astar(startNode, targetNode) {
        const openSet = [startNode];
        startNode.g = 0;
        startNode.f = this.heuristic(startNode, targetNode);
        
        while (openSet.length > 0) {
            openSet.sort((a, b) => a.f - b.f);
            const curr = openSet.shift();
            
            if (curr.isWall) continue;
            
            curr.isVisited = true;
            if (!curr.isStart && !curr.isTarget) {
                document.getElementById(`node-${curr.row}-${curr.col}`).classList.add('node-visited');
                await this.sleep(10);
            }
            
            if (curr === targetNode) {
                await this.animatePath(targetNode);
                return;
            }
            
            for (const neighbor of this.getNeighbors(curr)) {
                const tentativeG = curr.g + 1;
                if (tentativeG < neighbor.g) {
                    neighbor.previousNode = curr;
                    neighbor.g = tentativeG;
                    neighbor.h = this.heuristic(neighbor, targetNode);
                    neighbor.f = neighbor.g + neighbor.h;
                    if (!openSet.includes(neighbor)) {
                        openSet.push(neighbor);
                    }
                }
            }
        }
    }
}
window.Pathfinder = Pathfinder;
