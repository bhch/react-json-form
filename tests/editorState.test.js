import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import EditorState from '../src/editorState';
import ReactJSONForm from '../src/form';

// The web build provides React as a global for components such as Button.
global.React = React;


describe.each(['oneOf', 'anyOf'])('object with a referenced %s option', (keyword) => {
    const schema = {
        type: 'object',
        [keyword]: [{$ref: '#/$defs/sample_object'}],
        $defs: {
            sample_object: {
                type: 'object',
                properties: {
                    array_in_object: {type: 'array', items: {type: 'string'}}
                }
            }
        }
    };

    test('renders a new form with an empty array', () => {
        const state = EditorState.create(schema);
        expect(() => renderToStaticMarkup(<ReactJSONForm editorState={state} />)).not.toThrow();
        expect(state.getData()).toEqual({array_in_object: []});
    });

    test('fills a missing array when syncing existing data', () => {
        expect(EditorState.create(schema, {}).getData()).toEqual({array_in_object: []});
        const data = {array_in_object: ['saved']};
        expect(EditorState.create(schema, data).getData()).toEqual(data);
    });
});


test('renders nested array groups as well as individual rows', () => {
    const schema = {
        type: 'array',
        items: {type: 'object', properties: {name: {type: 'string'}}}
    };
    const state = EditorState.create(schema, [{name: 'Alice'}]);
    const markup = renderToStaticMarkup(<ReactJSONForm editorState={state} />);
    expect(markup).toContain('Alice');
});
