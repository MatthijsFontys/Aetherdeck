/** A small picture with a number, below a health bar. */
export function Status({ icon, amount, tip }: { icon: string; amount?: number | string; tip: string }) {
  return (
    <div className="status" key={amount} data-tip={tip}>
      <img src={icon} alt="" />
      {amount !== undefined && <span>{amount}</span>}
    </div>
  )
}
