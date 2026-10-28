import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CollectionTransfer from '../../components/CollectionTransfer/CollectionTransfer';
import {
  getCompleteMyCollection,
  importCollectionRecords,
  parseCollectionFile,
} from '../../services/collectionTransfer';

vi.mock('../../services/collectionTransfer', () => ({
  exportCollectionCsv: vi.fn(),
  exportCollectionJson: vi.fn(),
  getCompleteMyCollection: vi.fn(),
  importCollectionRecords: vi.fn(),
  parseCollectionFile: vi.fn(),
}));

describe('CollectionTransfer', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('when rendered, expect only the button visible until the modal opens', () => {
    render(<CollectionTransfer onImported={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Exportar CSV' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Importar y exportar' }));

    expect(screen.getByRole('dialog', { name: 'Importar y exportar' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar copia JSON' })).toBeInTheDocument();
    expect(screen.getByLabelText('Archivo para importar')).toHaveAttribute('type', 'file');
    expect(screen.getByText(/La importación añade o actualiza unidades sin borrar otros cómics/))
      .toBeInTheDocument();
  });

  it('when closing the modal, expect focus and scrolling restored', async () => {
    render(<CollectionTransfer onImported={vi.fn()} />);
    const trigger = screen.getByRole('button', { name: 'Importar y exportar' });
    const previousOverflow = document.body.style.overflow;
    fireEvent.click(trigger);
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
      expect(document.body.style.overflow).toBe(previousOverflow);
    });
  });

  it('when exporting, expect closing prevented until the operation finishes', async () => {
    let rejectExport;
    getCompleteMyCollection.mockImplementation(() => new Promise((resolve, reject) => {
      rejectExport = reject;
    }));
    render(<CollectionTransfer onImported={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Importar y exportar' }));

    fireEvent.click(screen.getByRole('button', { name: 'Exportar CSV' }));

    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeDisabled();
    const cancelEvent = new Event('cancel', { cancelable: true });
    fireEvent(screen.getByRole('dialog'), cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    rejectExport(new Error('Servicio no disponible'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeEnabled();
  });

  it('when importing inside the modal, expect preview, result and catalog refresh preserved', async () => {
    const onImported = vi.fn();
    const records = [{ comicId: 'comic-1', units: 2 }];
    parseCollectionFile.mockReturnValue({ valid: records, invalid: [] });
    importCollectionRecords.mockResolvedValue({
      imported: 1, unmatched: [], failed: [],
    });
    render(<CollectionTransfer onImported={onImported} />);
    fireEvent.click(screen.getByRole('button', { name: 'Importar y exportar' }));
    const file = new File(['comicId,units\ncomic-1,2'], 'collection.csv', { type: 'text/csv' });

    fireEvent.change(screen.getByLabelText('Archivo para importar'), { target: { files: [file] } });
    fireEvent.click(await screen.findByRole('button', { name: 'Importar 1 registro(s)' }));

    await waitFor(() => expect(onImported).toHaveBeenCalledOnce());
    expect(importCollectionRecords).toHaveBeenCalledWith(records, expect.any(Function));
    expect(screen.getByRole('status')).toHaveTextContent('1 registro(s) importado(s) o actualizado(s).');
    expect(screen.getByRole('dialog')).toBeVisible();
  });
});
