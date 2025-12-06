import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axios from 'axios';
import styled from 'styled-components';

const ErrorText = styled.p`
    color: red;
    font-size: 0.85em;
    margin-top: 5px;
`;

const API_URL = 'http://localhost:8080/ecommerce/api/productos';

const EditProductForm = ({ product, onProductUpdated, onCancel }) => {
    const [id, setId] = useState('');
    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [categoria, setCategoria] = useState('');
    const [imagen, setImagen] = useState('');
    const [stock, setStock] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (product) {
            setId(product.id);
            setNombre(product.name || '');
            setPrecio(product.price ? String(product.price) : '');
            setDescripcion(product.description || '');
            setCategoria(product.category || '');
            setImagen(product.image || '');
            setStock(product.stock !== undefined ? String(product.stock) : '');
        }
    }, [product]);

    const validateForm = () => {
        const newErrors = {};
        if (!nombre.trim()) newErrors.nombre = 'El nombre es obligatorio.';
        if (Number(precio) <= 0 || isNaN(Number(precio)) || precio.trim() === '') newErrors.precio = 'El precio debe ser mayor a 0.';
        if (descripcion.length < 10) newErrors.descripcion = 'La descripción debe tener al menos 10 caracteres.';
        if (!categoria.trim()) newErrors.categoria = 'La categoría es obligatoria.';
        if (Number(stock) < 0 || isNaN(Number(stock))) newErrors.stock = 'El stock debe ser un número igual o mayor a 0.';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            toast.error('Por favor, corrige los errores del formulario.');
            return;
        }

        setLoading(true);
        try {
            const productoActualizado = {
                nombre,
                precio: Number(precio),
                descripcion,
                categoria,
                imagen: imagen || 'https://via.placeholder.com/300',
                stock: Number(stock)
            };

            const response = await axios.put(`${API_URL}/${id}`, productoActualizado);
            toast.success('Producto actualizado exitosamente!');

            if (onProductUpdated) {
                onProductUpdated({
                    id: response.data.id,
                    name: response.data.nombre,
                    price: Number(response.data.precio),
                    description: response.data.descripcion,
                    category: response.data.categoria,
                    image: response.data.imagen,
                    stock: response.data.stock
                });
            }
        } catch (error) {
            console.error('Error al actualizar producto:', error);
            toast.error('Error al actualizar el producto. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit} className="p-4 border rounded shadow-sm bg-light">
            <h3 className="mb-4 text-center">Editar Producto</h3>

            <Row className="mb-3">
                <Form.Group as={Col} controlId="editProductNombre">
                    <Form.Label>Nombre</Form.Label>
                    <Form.Control
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        isInvalid={!!errors.nombre}
                    />
                    <Form.Control.Feedback type="invalid">{errors.nombre}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group as={Col} controlId="editProductPrecio">
                    <Form.Label>Precio</Form.Label>
                    <Form.Control
                        type="number"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        isInvalid={!!errors.precio}
                    />
                    <Form.Control.Feedback type="invalid">{errors.precio}</Form.Control.Feedback>
                </Form.Group>
            </Row>

            <Row className="mb-3">
                <Form.Group as={Col} controlId="editProductCategoria">
                    <Form.Label>Categoría</Form.Label>
                    <Form.Control
                        type="text"
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                        isInvalid={!!errors.categoria}
                    />
                    <Form.Control.Feedback type="invalid">{errors.categoria}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group as={Col} controlId="editProductStock">
                    <Form.Label>Stock</Form.Label>
                    <Form.Control
                        type="number"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        isInvalid={!!errors.stock}
                    />
                    <Form.Control.Feedback type="invalid">{errors.stock}</Form.Control.Feedback>
                </Form.Group>
            </Row>

            <Form.Group className="mb-3" controlId="editProductImagen">
                <Form.Label>URL Imagen</Form.Label>
                <Form.Control
                    type="text"
                    value={imagen}
                    onChange={(e) => setImagen(e.target.value)}
                />
            </Form.Group>

            <Form.Group className="mb-3" controlId="editProductDescripcion">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={3}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    isInvalid={!!errors.descripcion}
                />
                <Form.Control.Feedback type="invalid">{errors.descripcion}</Form.Control.Feedback>
            </Form.Group>

            <div className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2" onClick={onCancel} disabled={loading}>
                    Cancelar
                </Button>
                <Button variant="success" type="submit" disabled={loading}>
                    {loading ? (
                        <>
                            <Spinner as="span" animation="border" size="sm" />
                            <span className="ms-2">Guardando...</span>
                        </>
                    ) : 'Guardar Cambios'}
                </Button>
            </div>
        </Form>
    );
};

export default EditProductForm;
