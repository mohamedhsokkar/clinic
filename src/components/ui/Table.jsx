const Table = ({ columns, data, renderRow }) => {
  return (
    <div className="table-scroll">
      <table style={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} style={styles.th}>
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>{data.map(renderRow)}</tbody>
      </table>
    </div>
  );
};

const styles = {
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
  },
  th: {
    textAlign: "left",
    borderBottom: "1px solid var(--border)",
    padding: "12px",
  },
};

export default Table;
