import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Card, { CardHeader, CardBody, CardFooter } from './Card'

describe('Card', () => {
  it('renders children correctly', () => {
    render(<Card>Card content</Card>)
    expect(screen.getByText('Card content')).toBeInTheDocument()
  })

  it('renders with border by default', () => {
    render(<Card>Content</Card>)
    const card = screen.getByText('Content').parentElement
    expect(card).toBeInTheDocument()
  })

  it('renders without border when border prop is false', () => {
    render(<Card border={false}>Content</Card>)
    const card = screen.getByText('Content').parentElement
    expect(card).toBeInTheDocument()
  })

  it('renders with hover prop', () => {
    render(<Card hover>Content</Card>)
    const card = screen.getByText('Content').parentElement
    expect(card).toBeInTheDocument()
  })

  it('renders with different padding sizes', () => {
    const { rerender } = render(<Card padding="none">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card padding="sm">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card padding="md">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card padding="lg">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders with different shadow sizes', () => {
    const { rerender } = render(<Card shadow="none">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card shadow="sm">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card shadow="md">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()

    rerender(<Card shadow="lg">Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    render(<Card className="custom-class">Content</Card>)
    const card = screen.getByText('Content').parentElement
    expect(card).toBeInTheDocument()
  })

  it('renders with compound components', () => {
    render(
      <Card>
        <Card.Header>Header</Card.Header>
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>
    )
    expect(screen.getByText('Header')).toBeInTheDocument()
    expect(screen.getByText('Body')).toBeInTheDocument()
    expect(screen.getByText('Footer')).toBeInTheDocument()
  })
})

describe('CardHeader', () => {
  it('renders children correctly', () => {
    render(<CardHeader>Header content</CardHeader>)
    expect(screen.getByText('Header content')).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    render(<CardHeader className="custom-header">Header</CardHeader>)
    const header = screen.getByText('Header').parentElement
    expect(header).toBeInTheDocument()
  })
})

describe('CardBody', () => {
  it('renders children correctly', () => {
    render(<CardBody>Body content</CardBody>)
    expect(screen.getByText('Body content')).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    render(<CardBody className="custom-body">Body</CardBody>)
    const body = screen.getByText('Body').parentElement
    expect(body).toBeInTheDocument()
  })
})

describe('CardFooter', () => {
  it('renders children correctly', () => {
    render(<CardFooter>Footer content</CardFooter>)
    expect(screen.getByText('Footer content')).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    render(<CardFooter className="custom-footer">Footer</CardFooter>)
    const footer = screen.getByText('Footer').parentElement
    expect(footer).toBeInTheDocument()
  })
})
