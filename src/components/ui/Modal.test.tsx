import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Modal from './Modal'

describe('Modal', () => {
  const mockOnClose = vi.fn()

  beforeEach(() => {
    mockOnClose.mockClear()
    // Create a portal root for testing
    const portalRoot = document.createElement('div')
    portalRoot.id = 'portal-root'
    document.body.appendChild(portalRoot)
  })

  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose}>
        Modal content
      </Modal>
    )
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument()
  })

  it('renders when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Modal content
      </Modal>
    )
    expect(screen.getByText('Modal content')).toBeInTheDocument()
  })

  it('renders title when provided', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Modal Title">
        Content
      </Modal>
    )
    expect(screen.getByText('Modal Title')).toBeInTheDocument()
  })

  it('renders close button by default', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Content
      </Modal>
    )
    expect(screen.getByLabelText('Close modal')).toBeInTheDocument()
  })

  it('hides close button when showCloseButton is false', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} showCloseButton={false}>
        Content
      </Modal>
    )
    expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Content
      </Modal>
    )
    fireEvent.click(screen.getByLabelText('Close modal'))
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when overlay is clicked', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Content
      </Modal>
    )
    // Click on the overlay (the outer container)
    const overlay = screen.getByRole('dialog').parentElement
    fireEvent.click(overlay!)
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose on overlay click when closeOnOverlayClick is false', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} closeOnOverlayClick={false}>
        Content
      </Modal>
    )
    const overlay = screen.getByRole('dialog').parentElement
    fireEvent.click(overlay!)
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('calls onClose when Escape key is pressed', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Content
      </Modal>
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose on Escape when closeOnEscape is false', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} closeOnEscape={false}>
        Content
      </Modal>
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('renders footer when provided', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} footer={<button>Footer Button</button>}>
        Content
      </Modal>
    )
    expect(screen.getByText('Footer Button')).toBeInTheDocument()
  })

  it('renders with different sizes', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={mockOnClose} size="sm">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Modal isOpen={true} onClose={mockOnClose} size="md">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Modal isOpen={true} onClose={mockOnClose} size="lg">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Modal isOpen={true} onClose={mockOnClose} size="xl">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Modal isOpen={true} onClose={mockOnClose} size="full">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('renders with custom className', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} className="custom-modal">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('has correct accessibility attributes', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        Content
      </Modal>
    )
    const modal = screen.getByRole('dialog')
    expect(modal).toHaveAttribute('aria-modal', 'true')
    expect(modal).toHaveAttribute('aria-labelledby', 'modal-title')
  })

  it('prevents body scroll when open', () => {
    const { unmount } = render(
      <Modal isOpen={true} onClose={mockOnClose}>
        Content
      </Modal>
    )
    expect(document.body.style.overflow).toBe('hidden')
    
    unmount()
    // After unmount, scroll should be restored
    expect(document.body.style.overflow).toBe('')
  })
})
