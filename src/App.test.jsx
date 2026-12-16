import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

describe('App — Simulador de Sistemas Operativos', () => {
  it('renders CPU Scheduler by default and loads sample processes', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Simulador de Sistemas Operativos/i })
    ).toBeInTheDocument();

    const loadSampleBtn = screen.getAllByRole('button', { name: /Cargar Ejemplo/i })[0];
    await user.click(loadSampleBtn);

    expect(screen.getByText(/Lista de Procesos \(5\)/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Diagrama de Gantt/i })).toBeInTheDocument();
  });

  it('shows inline validation error for duplicate process IDs without window.alert', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^ID$/i), 'P1');
    await user.type(screen.getByLabelText(/Llegada/i), '0');
    await user.type(screen.getByLabelText(/^Servicio$/i), '4');
    await user.click(screen.getByRole('button', { name: /Agregar a la Lista/i }));

    await user.type(screen.getByLabelText(/^ID$/i), 'P1');
    await user.type(screen.getByLabelText(/Llegada/i), '1');
    await user.type(screen.getByLabelText(/^Servicio$/i), '2');
    await user.click(screen.getByRole('button', { name: /Agregar a la Lista/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/ya existe/i);
  });

  it('switches to Concurrency tab and navigates between scenarios cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    const concurrencyTab = screen.getByRole('tab', { name: /Concurrencia/i });
    await user.click(concurrencyTab);

    expect(
      screen.getByRole('heading', { name: /Laboratorio de Concurrencia y Sincronización/i })
    ).toBeInTheDocument();

    const scenarioSelect = screen.getByLabelText(/Problema clásico de concurrencia/i);
    await user.selectOptions(scenarioSelect, 'CIGARETTE_SMOKERS');

    expect(screen.getByText(/Mesa del Agente/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Poner Ingredientes/i })).toBeInTheDocument();
  });
});
