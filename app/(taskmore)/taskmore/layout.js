import Nav from "../ui/nav";
import Grid from '@mui/material/Unstable_Grid2';
import Card from '@mui/material/Card';

export default function Layout({ children }) {
  return (
    <Card sx={{ height: '100%', boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px' }}>
      <Grid container spacing={2} sx={{ m: 0, height: '100%' }}>
        <Grid xs={1} sx={{ position: 'relative', borderRight: 'thin solid var(--border)', height: '100%' }} className="Wrap_Scroll">
          <Nav />
        </Grid>
        <Grid
          xs={11}
          sx={{
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {children}
        </Grid>
      </Grid >
    </Card>
  )
}