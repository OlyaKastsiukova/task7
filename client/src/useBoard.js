import { useCallback, useEffect, useRef, useState } from 'react';
import { App } from 'antd';

function mergeElement(elements, changed) {
  const { [changed.id]: old, ...others } = elements;
  return changed.deleted ? others : { ...elements, [changed.id]: { ...old, ...changed } };
}

export default function useBoard(boardId, user) {
  const { message: toast } = App.useApp();
  const [status, setStatus] = useState('connecting');
  const [closeReason, setCloseReason] = useState('');
  const [board, setBoard] = useState(null);
  const [elements, setElements] = useState({});
  const [drafts, setDrafts] = useState({});
  const [undoTitles, setUndoTitles] = useState({ undo: null, redo: null });

  const socketRef = useRef(null);
  const waitingRef = useRef([]);

  const send = useCallback((data) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(JSON.stringify(data));
  }, []);

  useEffect(() => {
    let reconnectTimer;
    let isStopped = false;

    function isOutdated(element, actionId) {
      if (element.deleted) return false;
      const lastAction = waitingRef.current.findLast((action) => action.element.id === element.id);
      return lastAction && lastAction.id !== actionId;
    }

    function handleMessage(data) {
      switch (data.type) {
        case 'board': {
          setBoard(data.board);
          setDrafts({});
          let loaded = Object.fromEntries(data.elements.map((element) => [element.id, element]));
          for (const action of waitingRef.current) {
            loaded = mergeElement(loaded, action.element);
            send({ type: 'action', action });
          }
          setElements(loaded);
          setStatus('online');
          break;
        }
        case 'element':
          if (!isOutdated(data.element, data.actionId)) setElements((current) => mergeElement(current, data.element));
          setDrafts((current) => ({ ...current, [data.socketId]: null }));
          break;
        case 'actionDone':
          waitingRef.current = waitingRef.current.filter((action) => action.id !== data.actionId);
          break;
        case 'draft':
          setDrafts((current) => ({ ...current, [data.socketId]: data.element }));
          break;
        case 'undoTitles':
          setUndoTitles({ undo: data.undo, redo: data.redo });
          break;
        case 'closed':
          isStopped = true;
          setCloseReason(data.text);
          setStatus('closed');
          break;
        case 'error':
          toast.error(data.text);
          socketRef.current.close();
          break;
      }
    }

    function connect() {
      const socket = new WebSocket(`${location.origin.replace('http', 'ws')}/ws`);
      socketRef.current = socket;
      socket.onopen = () => socket.send(JSON.stringify({ type: 'join', boardId, user }));
      socket.onmessage = (event) => {
        if (!isStopped) handleMessage(JSON.parse(event.data));
      };
      socket.onclose = () => {
        if (isStopped) return;
        setStatus((current) => (current === 'connecting' ? current : 'reconnecting'));
        reconnectTimer = setTimeout(connect, 1500);
      };
    }

    connect();
    return () => {
      isStopped = true;
      clearTimeout(reconnectTimer);
      socketRef.current.close();
    };
  }, [boardId, user, send, toast]);

  function doAction(title, element) {
    const action = { id: crypto.randomUUID(), title, element };
    waitingRef.current.push(action);
    setElements((current) => mergeElement(current, element));
    send({ type: 'action', action });
  }

  return { status, closeReason, board, elements, drafts, undoTitles, send, doAction };
}
