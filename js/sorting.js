class SorterView {
    constructor(containerId, sizeInput, speedInput, algoSelect) {
        this.container = document.getElementById(containerId);
        this.sizeInput = sizeInput;
        this.speedInput = speedInput;
        this.algoSelect = algoSelect;
        
        this.array = [];
        this.bars = [];
        this.isSorting = false;
        
        // Listen for resize to adjust bar width
        window.addEventListener('resize', () => this.drawArray());
    }

    // Delay function for animations
    async sleep() {
        // Speed formula: 1 to 100 max speed. Invert it for timeout.
        const speed = this.speedInput.value;
        const delayMs = 1000 - (speed * 9.8); // Range ~20ms to 1000ms
        return new Promise(resolve => setTimeout(resolve, delayMs));
    }

    generateArray() {
        const size = parseInt(this.sizeInput.value);
        this.array = [];
        this.container.innerHTML = '';
        this.bars = [];
        
        for (let i = 0; i < size; i++) {
            // Generate random values between 5 and 100 (percentage height)
            this.array.push(Math.floor(Math.random() * 95) + 5);
        }
        
        this.drawArray();
    }

    drawArray() {
        this.container.innerHTML = '';
        this.bars = [];
        
        const containerWidth = this.container.clientWidth;
        const size = this.array.length;
        // Calculate dynamic width based on container and gap
        const gap = 2; // px
        const barWidth = Math.max(2, (containerWidth - (size * gap)) / size);

        for (let i = 0; i < size; i++) {
            const bar = document.createElement('div');
            bar.classList.add('array-bar');
            bar.style.height = `${this.array[i]}%`;
            bar.style.width = `${barWidth}px`;
            
            this.container.appendChild(bar);
            this.bars.push(bar);
        }
    }

    async swap(i, j) {
        // Swap values in DOM visually
        const heightI = this.bars[i].style.height;
        this.bars[i].style.height = this.bars[j].style.height;
        this.bars[j].style.height = heightI;
        
        // Swap values in array conceptually
        let temp = this.array[i];
        this.array[i] = this.array[j];
        this.array[j] = temp;
        
        await this.sleep();
    }

    // Set colors for visual states
    setComparing(i, j) {
        if (i >= 0 && i < this.bars.length) this.bars[i].classList.add('comparing');
        if (j >= 0 && j < this.bars.length) this.bars[j].classList.add('comparing');
    }

    resetComparing(i, j) {
        if (i >= 0 && i < this.bars.length) this.bars[i].classList.remove('comparing');
        if (j >= 0 && j < this.bars.length) this.bars[j].classList.remove('comparing');
    }
    
    setSorted(i) {
        if (i >= 0 && i < this.bars.length) this.bars[i].classList.add('sorted');
    }

    // --- ALGORITHMS --- //

    async sort() {
        this.isSorting = true;
        const algo = this.algoSelect.value;
        
        // Remove sorted classes from previous run if any
        this.bars.forEach(bar => bar.classList.remove('sorted', 'comparing', 'active'));

        try {
            switch(algo) {
                case 'bubble': await this.bubbleSort(); break;
                case 'selection': await this.selectionSort(); break;
                case 'insertion': await this.insertionSort(); break;
                case 'merge': await this.mergeSortCaller(); break;
                case 'quick': await this.quickSortCaller(); break;
            }
            
            // Mark all as sorted at the end
            for(let i=0; i < this.bars.length; i++){
                this.setSorted(i);
                await new Promise(resolve => setTimeout(resolve, 10)); // quick visual sweep
            }
        } catch (e) {
            console.error("Sorting interrupted or failed:", e);
        }
        
        this.isSorting = false;
    }

    // BUBBLE SORT
    async bubbleSort() {
        let n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                this.setComparing(j, j + 1);
                await this.sleep();
                
                if (this.array[j] > this.array[j + 1]) {
                    await this.swap(j, j + 1);
                }
                
                this.resetComparing(j, j + 1);
            }
            this.setSorted(n - i - 1); // Last element in iteration is sorted
        }
        this.setSorted(0);
    }

    // SELECTION SORT
    async selectionSort() {
        let n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            // Find the minimum element in unsorted array
            let min_idx = i;
            this.bars[min_idx].classList.add('active'); // active means currently tracking min
            
            for (let j = i + 1; j < n; j++) {
                this.setComparing(j, j); // Highlight current checking element
                await this.sleep();
                
                if (this.array[j] < this.array[min_idx]) {
                    this.bars[min_idx].classList.remove('active');
                    min_idx = j;
                    this.bars[min_idx].classList.add('active');
                }
                this.resetComparing(j, j);
            }
            
            // Swap the found minimum element with the first element
            if (min_idx !== i) {
                this.setComparing(i, min_idx);
                await this.sleep();
                await this.swap(min_idx, i);
                this.resetComparing(i, min_idx);
            }
            
            this.bars[min_idx].classList.remove('active');
            this.setSorted(i);
        }
        this.setSorted(n - 1);
    }

    // INSERTION SORT
    async insertionSort() {
        let n = this.array.length;
        this.setSorted(0); // First element is consider sorted initially
        
        for (let i = 1; i < n; i++) {
            let key = this.array[i];
            let keyHeight = this.bars[i].style.height;
            let j = i - 1;
            
            this.bars[i].classList.add('active');
            await this.sleep();

            // Move elements of arr[0..i-1], that are greater than key,
            // to one position ahead of their current position
            while (j >= 0 && this.array[j] > key) {
                this.setComparing(j, j+1);
                
                // Visual swap representation (actually overriding value visually)
                this.bars[j + 1].style.height = this.bars[j].style.height;
                this.array[j + 1] = this.array[j];
                
                await this.sleep();
                this.resetComparing(j, j+1);
                j = j - 1;
            }
            
            // Insert the key
            this.bars[j + 1].style.height = keyHeight;
            this.array[j + 1] = key;
            this.bars[i].classList.remove('active');
            
            // Mark as visually sorted
            for(let k = 0; k <= i; k++) {
                this.setSorted(k);
            }
        }
    }

    // MERGE SORT
    async mergeSortCaller() {
        await this.mergeSort(0, this.array.length - 1);
    }

    async merge(l, m, r) {
        let n1 = m - l + 1;
        let n2 = r - m;

        let L = new Array(n1);
        let R = new Array(n2);
        let LHeight = new Array(n1);
        let RHeight = new Array(n2);

        for (let i = 0; i < n1; i++) {
            L[i] = this.array[l + i];
            LHeight[i] = this.bars[l + i].style.height;
            this.bars[l + i].classList.add('comparing');
        }
        for (let j = 0; j < n2; j++) {
            R[j] = this.array[m + 1 + j];
            RHeight[j] = this.bars[m + 1 + j].style.height;
            this.bars[m + 1 + j].classList.add('active');
        }
        
        await this.sleep();

        let i = 0, j = 0, k = l;

        while (i < n1 && j < n2) {
            if (L[i] <= R[j]) {
                this.array[k] = L[i];
                this.bars[k].style.height = LHeight[i];
                i++;
            } else {
                this.array[k] = R[j];
                this.bars[k].style.height = RHeight[j];
                j++;
            }
            k++;
            await this.sleep();
        }

        while (i < n1) {
            this.array[k] = L[i];
            this.bars[k].style.height = LHeight[i];
            i++;
            k++;
            await this.sleep();
        }

        while (j < n2) {
            this.array[k] = R[j];
            this.bars[k].style.height = RHeight[j];
            j++;
            k++;
            await this.sleep();
        }
        
        // Remove comparing classes
        for (let x = l; x <= r; x++) {
            this.bars[x].classList.remove('comparing', 'active');
        }
    }

    async mergeSort(l, r) {
        if (l >= r) return;
        let m = l + parseInt((r - l) / 2);
        await this.mergeSort(l, m);
        await this.mergeSort(m + 1, r);
        await this.merge(l, m, r);
    }

    // QUICK SORT
    async quickSortCaller() {
        await this.quickSort(0, this.array.length - 1);
    }

    async partition(low, high) {
        let pivot = this.array[high];
        this.bars[high].classList.add('active'); // Pivot is active coloring
        let i = (low - 1); 

        for (let j = low; j <= high - 1; j++) {
            this.setComparing(j, j);
            await this.sleep();

            if (this.array[j] < pivot) {
                i++;
                this.resetComparing(j, j);
                this.setComparing(i, j); // Visualizing standard swap
                await this.swap(i, j);
                this.resetComparing(i, j);
            } else {
                this.resetComparing(j, j);
            }
        }
        
        // Final pivot swap
        this.setComparing(i + 1, high);
        await this.swap(i + 1, high);
        this.resetComparing(i + 1, high);
        this.bars[high].classList.remove('active');
        this.bars[i + 1].classList.remove('active');
        
        return (i + 1);
    }

    async quickSort(low, high) {
        if (low < high) {
            let pi = await this.partition(low, high);
            // Pi is in correct position now, mark as sorted
            this.setSorted(pi);
            
            await this.quickSort(low, pi - 1);
            await this.quickSort(pi + 1, high);
        } else if (low === high) {
            this.setSorted(low);
        }
    }
}
// Export to window
window.SorterView = SorterView;
