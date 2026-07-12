import styles from './ModulePlaceholder.module.css';

const ModulePlaceholder = ({ title, description }) => {
  return (
    <div className={styles.wrap}>
      <h1>{title}</h1>
      <p>{description || 'This module will be implemented in the next development step.'}</p>
    </div>
  );
};

export default ModulePlaceholder;
