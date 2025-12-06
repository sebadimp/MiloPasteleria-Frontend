// src/components/FeaturedProducts.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:8080/ecommerce/api/productos';

const FeaturedProducts = () => {
    const { isAdmin } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFeaturedProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await axios.get(API_URL);

                const mappedProducts = response.data.map(p => ({
                    id: p.id,
                    nombre: p.nombre,
                    precio: Number(p.precio),
                    descripcion: p.descripcion,
                    categoria: p.categoria,
                    imagen: p.imagen
                }));

                const shuffled = [...mappedProducts].sort(() => Math.random() - 0.5);
                setProducts(shuffled.slice(0, 6));

            } catch (err) {
                console.error("Error fetching featured products:", err);
                setError('Error al cargar productos destacados.');
                toast.error('Error al cargar productos destacados.');
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedProducts();
    }, []);

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" />
                <p className="mt-2">Cargando productos destacados...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5 text-center">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="my-5">
            <h2 className="text-center mb-4">Algunos de nuestros productos</h2>

            {products.length === 0 ? (
                <Alert variant="info" className="text-center">
                    No hay productos destacados disponibles.
                </Alert>
            ) : (
                <Row xs={1} md={2} lg={3} className="g-4 justify-content-center">
                    {products.map(product => (
                        <Col key={product.id}>
                            <Card className="h-100 shadow-sm d-flex flex-column">

                                <Card.Img
                                    variant="top"
                                    src={product.imagen || 'https://via.placeholder.com/300x200?text=Sin+Imagen'}
                                    alt={product.nombre}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                />

                                <Card.Body className="d-flex flex-column">
                                    <Card.Title as="h5">{product.nombre}</Card.Title>
                                    <Card.Text className="text-muted">
                                        ${product.precio.toFixed(2)}
                                    </Card.Text>

                                    <div className="mt-auto">
                                        <Button
                                            as={Link}
                                            to={`/products/${product.id}`}
                                            variant="primary"
                                            className="w-100"
                                        >
                                            Ver Detalle
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            <div className="text-center mt-5">
                <Button as={Link} to="/products" variant="outline-primary" size="lg">
                    Ver todos los productos
                </Button>
            </div>
        </Container>
    );
};

export default FeaturedProducts;
