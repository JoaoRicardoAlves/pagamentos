import React from 'react';

export interface PaymentRow {
    filCod: number;
    priEspRefcliente: string;
    usnDesNomeFimDoc: string;
    dpeNomPessoa: string;
    titMnyValor: number;
    titDtaVencimento: number;
}

interface PaymentTableProps {
    rows: PaymentRow[];
}

const PaymentTable: React.FC<PaymentTableProps> = ({ rows }) => {
    const getBranchColor = (filial: number) => {
        switch (filial) {
            case 1: return '#2061ecff'; // Blue
            case 2: return '#E91E63'; // Pink
            case 3: return '#6A1B9A'; // Purple
            case 4: return '#009688'; // Teal
            default: return '#999';
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const formatDate = (timestamp: number) => {
        if (!timestamp) return '-';
        return new Date(timestamp).toLocaleDateString('pt-BR');
    };

    if (rows.length === 0) {
        return <div className="no-data">Nenhum pagamento encontrado.</div>;
    }

    return (
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '40px', textAlign: 'center' }}>St</th>
                        <th>Filial</th>
                        <th>Ref. Cliente</th>
                        <th>Usuário</th>
                        <th>Nome / Entidade</th>
                        <th style={{ textAlign: 'right' }}>Valor</th>
                        <th style={{ textAlign: 'center' }}>Vencimento</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                            <td style={{ textAlign: 'center' }}>
                                <span
                                    className="status-dot"
                                    style={{ backgroundColor: getBranchColor(row.filCod) }}
                                ></span>
                            </td>
                            <td>Filial {row.filCod || 'N/A'}</td>
                            <td>{row.priEspRefcliente || '-'}</td>
                            <td className="user-col">{row.usnDesNomeFimDoc || '-'}</td>
                            <td style={{ fontWeight: 500 }}>{row.dpeNomPessoa || 'Sem Nome'}</td>
                            <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                {formatCurrency(row.titMnyValor)}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                                {formatDate(row.titDtaVencimento)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PaymentTable;
