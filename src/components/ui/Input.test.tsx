import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Input from './Input'

describe('Input', () => {
  it('renders input element', () => {
    render(<Input placeholder="Enter text" />)
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument()
  })

  it('renders label when provided', () => {
    render(<Input label="Username" />)
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
  })

  it('renders with default variant', () => {
    render(<Input placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeInTheDocument()
  })

  it('renders with filled variant', () => {
    render(<Input variant="filled" placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeInTheDocument()
  })

  it('renders with outlined variant', () => {
    render(<Input variant="outlined" placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeInTheDocument()
  })

  it('displays error message when error prop is provided', () => {
    render(<Input error="This field is required" />)
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('displays helper text when provided and no error', () => {
    render(<Input helperText="Enter your username" />)
    expect(screen.getByText('Enter your username')).toBeInTheDocument()
  })

  it('hides helper text when error is present', () => {
    render(<Input helperText="Helper text" error="Error message" />)
    expect(screen.queryByText('Helper text')).not.toBeInTheDocument()
    expect(screen.getByText('Error message')).toBeInTheDocument()
  })

  it('renders left icon when provided', () => {
    render(<Input leftIcon={<span data-testid="left-icon">🔍</span>} />)
    expect(screen.getByTestId('left-icon')).toBeInTheDocument()
  })

  it('renders right icon when provided', () => {
    render(<Input rightIcon={<span data-testid="right-icon">✓</span>} />)
    expect(screen.getByTestId('right-icon')).toBeInTheDocument()
  })

  it('renders with fullWidth prop', () => {
    render(<Input fullWidth placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeInTheDocument()
  })

  it('disables input when disabled prop is true', () => {
    render(<Input disabled placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeDisabled()
  })

  it('handles change events', () => {
    const handleChange = vi.fn()
    render(<Input onChange={handleChange} placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    fireEvent.change(input, { target: { value: 'new value' } })
    expect(handleChange).toHaveBeenCalled()
  })

  it('renders with custom className', () => {
    render(<Input className="custom-class" placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toBeInTheDocument()
  })

  it('passes through additional HTML attributes', () => {
    render(<Input type="email" name="email" autoComplete="email" placeholder="test" />)
    const input = screen.getByPlaceholderText('test')
    expect(input).toHaveAttribute('type', 'email')
    expect(input).toHaveAttribute('name', 'email')
    expect(input).toHaveAttribute('autocomplete', 'email')
  })

  it('uses provided id when given', () => {
    render(<Input id="custom-id" label="Test" />)
    const input = document.getElementById('custom-id')
    expect(input).toBeInTheDocument()
  })

  it('generates id when not provided', () => {
    render(<Input label="Test Label" />)
    const input = screen.getByLabelText('Test Label')
    expect(input).toHaveAttribute('id')
  })
})
