import { useState } from 'react';
import { Input, Modal } from 'antd';

export default function NewBoardDialog({ open, onCancel, onCreate }) {
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleOk() {
    setIsSaving(true);
    await onCreate(name);
    setIsSaving(false);
  }

  return (
    <Modal title="New board" open={open} onCancel={onCancel} onOk={handleOk} okText="Create board" confirmLoading={isSaving} width={440}>
      <div className="dialog-form">
        <label htmlFor="board-name">Name</label>
        <Input id="board-name" autoFocus maxLength={60} placeholder="Untitled board" value={name}
          onChange={(event) => setName(event.target.value)} onPressEnter={handleOk} />
      </div>
    </Modal>
  );
}
