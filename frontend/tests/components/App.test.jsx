
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../../src/App.jsx';

describe('App', () => {
    it('should render the application title', () => {
        render(<App />);

        expect(
            screen.getByRole('heading', { name: /get started/i })
        ).toBeInTheDocument();
    });
});
