import React from 'react';
import { Form, InputGroup } from 'react-bootstrap';

const FormInput = ({ label, type, name, placeholder, value, onChange, icon, isInvalid, error, additionalText }) => {
    return (
        <Form.Group className="mb-3" controlId={name}>
            <div className="d-flex justify-content-between">
                {label && <Form.Label>{label}</Form.Label>}
                {additionalText && additionalText}
            </div>
            <InputGroup className="has-validation">
                {icon && (
                    <InputGroup.Text className="bg-white text-muted">
                        {icon}
                    </InputGroup.Text>
                )}
                <Form.Control
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    isInvalid={isInvalid}
                />
                <Form.Control.Feedback type="invalid">
                    {error}
                </Form.Control.Feedback>
            </InputGroup>
        </Form.Group>
    );
};

export default FormInput;
