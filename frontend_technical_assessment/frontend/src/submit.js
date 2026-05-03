// submit.js

import { useState } from 'react';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { PipelineResultModal } from './PipelineResultModal';

/**
 * Renders the "Run Pipeline" button and the result modal.
 * State is kept local — no global store needed for transient UI.
 */
export const SubmitButton = () => {
    const [loading,  setLoading]  = useState(false);
    // result holds { num_nodes, num_edges, is_dag } or null
    const [result,   setResult]   = useState(null);
    const [apiError, setApiError] = useState(null);

    const { nodes, edges } = useStore((state) => ({
        nodes: state.nodes,
        edges: state.edges,
    }), shallow);

    const handleSubmit = async () => {
        if (loading) return;
        setLoading(true);
        setResult(null);
        setApiError(null);

        try {
            const formData = new FormData();
            formData.append('pipeline', JSON.stringify({ nodes, edges }));

            const response = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                body:   formData,
            });

            if (response.ok) {
                const data = await response.json();
                setResult(data);
            } else {
                const text = await response.text().catch(() => 'Unknown error');
                setApiError(`Backend returned ${response.status}: ${text}`);
            }
        } catch (err) {
            console.error('Submission error:', err);
            setApiError(err.message || 'Failed to reach the backend.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setResult(null);
        setApiError(null);
    };

    return (
        <>
            <div className="submit-wrapper">
                <button
                    id="pipeline-submit-btn"
                    className={`submit-btn${loading ? ' loading' : ''}`}
                    onClick={handleSubmit}
                    disabled={loading}
                    aria-label="Analyse pipeline"
                >
                    {loading ? (
                        <>
                            <span className="spinner" />
                            Analysing…
                        </>
                    ) : (
                        <>
                            <span className="submit-btn-icon">▶</span>
                            Run Pipeline
                        </>
                    )}
                </button>
            </div>

            {/* Modal is rendered right here in the tree — no portal needed */}
            <PipelineResultModal
                result={result}
                error={apiError}
                onClose={handleClose}
            />
        </>
    );
};
