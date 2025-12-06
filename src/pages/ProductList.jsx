import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Container, Row, Col, Card, Button, Spinner, Alert, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

import AddProductForm from '../components/AddProductForm';
import EditProductForm from '../components/EditProductForm';
import ConfirmationModal from '../components/ConfirmationModal';
import PaginationComponent from '../components/Pagination';
import { Modal } from 'react-bootstrap';

const API_URL = 'http://localhost:8080/ecommerce/api/productos';

const ProductList = () => {
    const { isAdmin } = useAuth();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [nombreFilter, setNombreFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [productsPerPage] = useState(9);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);
    const [productToEdit, setProductToEdit] = useState(null);

    const [showAddModal, setShowAddModal] = useState(false);

    // Trae productos filtrados por endpoint
    const fetchProducts = async (filters = {}) => {
        setLoading(true);
        setError(null);
        try {
            let url = `${API_URL}/buscar`;
            const params = new URLSearchParams();

            params.append('nombre', filters.nombre || '');
            params.append('categoria', filters.categoria || '');
            if (filters.minPrecio !== undefined) params.append('minPrecio', filters.minPrecio);
            if (filters.maxPrecio !== undefined) params.append('maxPrecio', filters.maxPrecio);

            url += `?${params.toString()}`;

            const response = await axios.get(url);
            const mappedProducts = response.data.map(p => ({
                id: p.id,
                name: p.nombre,
                price: Number(p.precio),
                description: p.descripcion,
                category: p.categoria,
                image: p.imagen,
                stock: p.stock,
            }));
            setProducts(mappedProducts);
            setCurrentPage(1);
        } catch (err) {
            console.error("Error fetching products:", err);
            setError('Error al cargar los productos. Por favor, intenta de nuevo más tarde.');
            toast.error('Error al obtener productos desde la API.');
        } finally {
            setLoading(false);
        }
    };

    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    useEffect(() => {
        fetchProducts(); // carga inicial: todos los productos
    }, []);

    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        if (!productToDelete) return;
        setShowDeleteModal(false);
        try {
            await axios.delete(`${API_URL}/${productToDelete.id}`);
            setProducts(products.filter(p => p.id !== productToDelete.id));
            toast.success(`Producto "${productToDelete.name}" eliminado exitosamente!`);
        } catch (err) {
            console.error('Error al eliminar producto:', err);
            toast.error('Error al eliminar el producto. Intenta de nuevo.');
        } finally {
            setProductToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setShowDeleteModal(false);
        setProductToDelete(null);
    };

    const handleEditClick = (product) => {
        setProductToEdit(product);
        setShowEditModal(true);
    };

    const handleProductUpdated = (updatedProduct) => {
        setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
        setShowEditModal(false);
        setProductToEdit(null);
    };

    const handleCancelEdit = () => {
        setShowEditModal(false);
        setProductToEdit(null);
    };

    const handleProductAdded = (newProduct) => {
        setProducts([...products, newProduct]);
        setShowAddModal(false);
    };

    const applyFilters = () => {
        if ((minPrice && !maxPrice) || (!minPrice && maxPrice)) {
            toast.error('Para filtrar por precio, ambos campos (mínimo y máximo) son requeridos.');
            return;
        }
        fetchProducts({
            nombre: nombreFilter,
            categoria: categoryFilter,
            minPrecio: minPrice ? Number(minPrice) : undefined,
            maxPrecio: maxPrice ? Number(maxPrice) : undefined,
        });
    };

    const clearFilters = () => {
        setNombreFilter('');
        setCategoryFilter('');
        setMinPrice('');
        setMaxPrice('');
        fetchProducts();
    };

    if (loading) return (
        <Container className="mt-5 text-center">
            <Spinner animation="border" role="status" />
            <p className="mt-2">Cargando productos...</p>
        </Container>
    );

    if (error) return (
        <Container className="mt-5 text-center">
            <Alert variant="danger" className="mx-auto" style={{ maxWidth: '600px' }}>
                {error}
                <p className="mt-2">Verifica tu conexión o el estado de la API.</p>
            </Alert>
        </Container>
    );

    return (
        <Container className="mt-5">
            <Helmet><title>Catálogo de Productos</title></Helmet>

            <Row className="mb-4 align-items-center">
                <Col><h1>Catálogo de Productos</h1></Col>
                {isAdmin && (
                    <Col xs="auto">
                        <Button variant="success" onClick={() => setShowAddModal(true)}>
                            <FaPlus className="me-1" /> Agregar Producto
                        </Button>
                    </Col>
                )}
            </Row>

            {/* Filtros */}
            <Row className="mb-3 g-2">
                <Col md={3}>
                    <Form.Control
                        type="text"
                        placeholder="Nombre..."
                        value={nombreFilter}
                        onChange={e => setNombreFilter(e.target.value)}
                    />
                </Col>
                <Col md={2}>
                    <Form.Control
                        type="text"
                        placeholder="Categoría..."
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                    />
                </Col>
                <Col md={2}>
                    <Form.Control
                        type="number"
                        placeholder="Precio min"
                        value={minPrice}
                        onChange={e => setMinPrice(e.target.value)}
                    />
                </Col>
                <Col md={2}>
                    <Form.Control
                        type="number"
                        placeholder="Precio max"
                        value={maxPrice}
                        onChange={e => setMaxPrice(e.target.value)}
                    />
                </Col>
                <Col md={3} className="d-flex">
                    <Button onClick={applyFilters} className="me-2" style={{ backgroundColor: 'orange', borderColor: 'orange' }}>
                        Aplicar filtros
                    </Button>
                    <Button onClick={clearFilters} style={{ backgroundColor: 'orange', borderColor: 'orange' }}>
                        Limpiar filtros
                    </Button>
                </Col>
            </Row>

            {currentProducts.length === 0 && (
                <Alert variant="info" className="text-center">
                    {nombreFilter || categoryFilter || minPrice || maxPrice ? 'No se encontraron productos con esos filtros.' : 'No hay productos disponibles.'}
                </Alert>
            )}

            <Row xs={1} md={2} lg={3} className="g-4">
                {currentProducts.map(product => (
                    <Col key={product.id}>
                        <Card className="h-100 shadow-sm d-flex flex-column">
                            <Card.Img
                                variant="top"
                                src={product.image || 'https://via.placeholder.com/300x200'}
                                alt={product.name}
                                style={{ height: '200px', objectFit: 'cover' }}
                            />
                            <Card.Body className="d-flex flex-column">
                                <Card.Title as="h5">{product.name}</Card.Title>
                                <Card.Subtitle className="mb-2 text-muted">{product.category}</Card.Subtitle>
                                <div className="d-flex justify-content-between align-items-center mt-auto">
                                    <span className="fs-5 fw-bold">${product.price.toFixed(2)}</span>
                                    {isAdmin && (
                                        <div>
                                            <Button variant="info" size="sm" className="me-2" onClick={() => handleEditClick(product)}><FaEdit /></Button>
                                            <Button variant="danger" size="sm" onClick={() => handleDeleteClick(product)}><FaTrash /></Button>
                                        </div>
                                    )}
                                </div>
                                <Link to={`/products/${product.id}`} className="btn btn-primary btn-sm mt-3">Ver Detalles</Link>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            {products.length > productsPerPage && (
                <PaginationComponent
                    productsPerPage={productsPerPage}
                    totalProducts={products.length}
                    paginate={paginate}
                    currentPage={currentPage}
                />
            )}

            {isAdmin && (
                <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
                    <Modal.Header closeButton>
                        <Modal.Title>Agregar Nuevo Producto</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <AddProductForm onProductAdded={handleProductAdded} />
                    </Modal.Body>
                </Modal>
            )}

            {isAdmin && (
                <Modal show={showEditModal} onHide={handleCancelEdit} centered>
                    <Modal.Header closeButton>
                        <Modal.Title>Editar Producto</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        {productToEdit && (
                            <EditProductForm
                                product={productToEdit}
                                onProductUpdated={handleProductUpdated}
                                onCancel={handleCancelEdit}
                            />
                        )}
                    </Modal.Body>
                </Modal>
            )}

            {isAdmin && (
                <ConfirmationModal
                    show={showDeleteModal}
                    title="Confirmar Eliminación"
                    message={productToDelete ? `¿Estás seguro de que quieres eliminar "${productToDelete.name}"? Esta acción es irreversible.` : '¿Estás seguro de que quieres eliminar este producto?'}
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                />
            )}
        </Container>
    );
};

export default ProductList;
