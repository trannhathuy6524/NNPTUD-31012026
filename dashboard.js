// Biến lưu trữ toàn bộ sản phẩm
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let currentSort = { column: null, direction: 'asc' };

// Hàm getAll để lấy tất cả sản phẩm từ API
async function getAll() {
    const apiUrl = 'https://api.escuelajs.co/api/v1/products';
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const table = document.getElementById('productTable');
    const tbody = document.getElementById('productBody');

    try {
        // Gọi API
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const products = await response.json();

        // Lưu vào biến global
        allProducts = products;
        filteredProducts = products;

        // Ẩn loading
        loading.style.display = 'none';

        // Hiển thị bảng, search box, page size và pagination
        table.style.display = 'table';
        document.getElementById('searchInput').style.display = 'block';
        document.getElementById('pageSizeContainer').style.display = 'flex';
        document.getElementById('paginationContainer').style.display = 'flex';

        // Render sản phẩm vào bảng
        currentPage = 1;
        renderPage();

    } catch (err) {
        // Xử lý lỗi
        loading.style.display = 'none';
        error.style.display = 'block';
        error.textContent = `Lỗi khi tải dữ liệu: ${err.message}`;
        console.error('Error:', err);
    }
}

// Hàm render trang hiện tại
function renderPage() {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);

    renderProducts(pageProducts);
    renderPagination();
    updatePageInfo();
}

// Hàm render sản phẩm vào bảng
function renderProducts(products) {
    const tbody = document.getElementById('productBody');
    tbody.innerHTML = ''; // Xóa nội dung cũ

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">Không tìm thấy sản phẩm nào</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        
        // Lấy hình ảnh đầu tiên từ mảng images và làm sạch URL
        let imageUrl = 'https://via.placeholder.com/100';
        if (product.images && product.images.length > 0) {
            // Loại bỏ dấu ngoặc vuông và khoảng trắng thừa
            imageUrl = product.images[0].replace(/[\[\]"]/g, '').trim();
        }

        row.innerHTML = `
            <td>${product.id}</td>
            <td><img src="${imageUrl}" alt="${product.title}" class="product-image" referrerpolicy="no-referrer" onerror="this.src='https://via.placeholder.com/100?text=No+Image'" /></td>
            <td>${product.title}</td>
            <td>$${product.price}</td>
            <td>${product.category?.name || 'N/A'}</td>
        `;

        // Thêm tooltip cho description
        const tooltip = document.createElement('div');
        tooltip.className = 'description-tooltip';
        tooltip.textContent = product.description || 'Không có mô tả';
        row.appendChild(tooltip);

        tbody.appendChild(row);
    });
}

// Hàm render pagination
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';

    // Nút Previous
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '« Trước';
    prevBtn.className = 'page-btn';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            renderPage();
        }
    };
    paginationContainer.appendChild(prevBtn);

    // Các nút số trang
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = 'page-btn' + (i === currentPage ? ' active' : '');
        pageBtn.onclick = () => {
            currentPage = i;
            renderPage();
        };
        paginationContainer.appendChild(pageBtn);
    }

    // Nút Next
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Sau »';
    nextBtn.className = 'page-btn';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderPage();
        }
    };
    paginationContainer.appendChild(nextBtn);
}

// Hàm cập nhật thông tin trang
function updatePageInfo() {
    const startIndex = (currentPage - 1) * pageSize + 1;
    const endIndex = Math.min(currentPage * pageSize, filteredProducts.length);
    const total = filteredProducts.length;

    document.getElementById('pageInfo').textContent = 
        `Hiển thị ${startIndex}-${endIndex} của ${total} sản phẩm`;
}

// Hàm tìm kiếm theo title
function searchProducts(searchTerm) {
    filteredProducts = allProducts.filter(product => {
        return product.title.toLowerCase().includes(searchTerm.toLowerCase());
    });
    currentPage = 1;
    applySorting();
    renderPage();
}

// Hàm sắp xếp
function sortBy(column) {
    // Nếu đang sắp xếp cùng cột thì đổi chiều, nếu không thì mặc định tăng dần
    if (currentSort.column === column) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.column = column;
        currentSort.direction = 'asc';
    }

    applySorting();
    updateSortIcons();
    renderPage();
}

// Hàm áp dụng sắp xếp
function applySorting() {
    if (!currentSort.column) return;

    filteredProducts.sort((a, b) => {
        let valueA, valueB;

        if (currentSort.column === 'price') {
            valueA = a.price;
            valueB = b.price;
        } else if (currentSort.column === 'title') {
            valueA = a.title.toLowerCase();
            valueB = b.title.toLowerCase();
        }

        if (currentSort.direction === 'asc') {
            return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
        } else {
            return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
        }
    });
}

// Hàm cập nhật icon sắp xếp
function updateSortIcons() {
    // Reset tất cả icons
    document.querySelectorAll('.sort-icon').forEach(icon => {
        icon.textContent = '▲▼';
        icon.classList.remove('active');
    });

    // Cập nhật icon của cột đang sắp xếp
    if (currentSort.column) {
        const icon = document.getElementById(`sort-${currentSort.column}`);
        if (icon) {
            icon.textContent = currentSort.direction === 'asc' ? '▲' : '▼';
            icon.classList.add('active');
        }
    }
}

// Gọi hàm getAll khi trang load
window.addEventListener('DOMContentLoaded', () => {
    getAll();

    // Thêm sự kiện onChange cho search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchProducts(e.target.value);
    });

    // Thêm sự kiện onChange cho page size selector
    const pageSizeSelect = document.getElementById('pageSize');
    pageSizeSelect.addEventListener('change', (e) => {
        pageSize = parseInt(e.target.value);
        currentPage = 1;
        renderPage();
    });
});
